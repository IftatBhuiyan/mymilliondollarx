import { describe, expect, it } from 'vitest'

import {
  CAMPAIGN_LIFETIME_MAXIMUM_AREA_SQUARE_INCHES,
  CAMPAIGN_LIFETIME_MAXIMUM_SPONSORSHIP_USD,
  CAMPAIGN_LIFETIME_MINIMUM_AREA_SQUARE_INCHES,
  CAMPAIGN_LIFETIME_MINIMUM_SPONSORSHIP_USD,
  DEFAULT_PLACEMENT_TERM,
  MINIMUM_PLACEMENT_DURATION_MONTHS,
  PLACEMENT_DURATION_OPTIONS,
  PLACEMENT_TERM_DISCLOSURES,
  PLACEMENT_TERM_OPTIONS,
  PlacementValidationError,
  addPlacement,
  estimateCampaignLifetimeSponsorshipUsd,
  estimatePlacement,
  removePlacement,
  selectAcceptedPlacementsForRenderer,
  updatePlacement,
  validatePlacement,
  type Placement,
  type PlacementReviewRecord,
} from './placement'

const placement: Placement = {
  id: 'placement-1',
  kind: 'text',
  content: 'NORTHLINE',
  x: 0.5,
  y: 0.5,
  width: 0.25,
  height: 0.2,
  rotationDegrees: 0,
  surface: 'driver-side',
  panel: 'driver-front-door',
  term: '12-month',
  durationMonths: 12,
}

describe('placement estimates', () => {
  it('defaults new proposals to 12 months and exposes the finite term choice', () => {
    expect(MINIMUM_PLACEMENT_DURATION_MONTHS).toBe(12)
    expect(PLACEMENT_DURATION_OPTIONS).toEqual([12])
    expect(DEFAULT_PLACEMENT_TERM).toBe('12-month')
    expect(PLACEMENT_TERM_OPTIONS).toEqual(['12-month', 'campaign-lifetime'])

    const invalidDuration = {
      ...placement,
      durationMonths: 6 as Placement['durationMonths'],
    }
    expect(validatePlacement(invalidDuration)).toContainEqual(
      expect.objectContaining({ code: 'unsupported-duration' }),
    )

    const invalidTerm = {
      ...placement,
      term: 'forever' as Placement['term'],
    }
    expect(validatePlacement(invalidTerm)).toContainEqual(
      expect.objectContaining({ code: 'unsupported-term' }),
    )
  })

  it('derives physical size, area, production, and total from panel-relative size', () => {
    const estimate = estimatePlacement(placement)

    expect(estimate).toMatchObject({
      status: 'provisional-installer-review-required',
      term: '12-month',
      durationMonths: 12,
      estimatedWidthInches: 10.75,
      estimatedHeightInches: 6.2,
      estimatedAreaSquareInches: 66.65,
      estimatedAreaSquareFeet: 0.46,
      monthlyRateUsd: 555.42,
      sponsorshipSubtotalUsd: 6_665.04,
      productionEstimateUsd: 86.57,
      totalEstimateUsd: 6_751.61,
    })
    expect(estimate.disclosure).toContain('Local 12-month proposal estimate')
    expect(estimate.disclosure).toContain('installer review')
  })

  it('requires a null month count for a valid campaign-lifetime term', () => {
    const permanentPlacement: Placement = {
      ...placement,
      term: 'campaign-lifetime',
      durationMonths: null,
    }
    const mismatchedDuration: Placement = {
      ...permanentPlacement,
      durationMonths: 12,
    }

    expect(validatePlacement(permanentPlacement)).toEqual([])
    expect(validatePlacement(mismatchedDuration)).toContainEqual(
      expect.objectContaining({ code: 'unsupported-duration' }),
    )
    expect(estimatePlacement(permanentPlacement)).toMatchObject({
      term: 'campaign-lifetime',
      durationMonths: null,
      monthlyRateUsd: null,
    })
  })

  it('maps the physical-area endpoints to the $50,000-$100,000 permanent range', () => {
    const minimumPlacement: Placement = {
      ...placement,
      panel: 'hood',
      surface: 'front',
      width: 3 / 52,
      height: 3 / 42,
      term: 'campaign-lifetime',
      durationMonths: null,
    }
    const maximumPlacement: Placement = {
      ...minimumPlacement,
      width: 1,
      height: 1,
    }

    expect(estimatePlacement(minimumPlacement)).toMatchObject({
      estimatedAreaSquareInches: CAMPAIGN_LIFETIME_MINIMUM_AREA_SQUARE_INCHES,
      sponsorshipSubtotalUsd: CAMPAIGN_LIFETIME_MINIMUM_SPONSORSHIP_USD,
    })
    expect(estimatePlacement(maximumPlacement)).toMatchObject({
      estimatedAreaSquareInches: CAMPAIGN_LIFETIME_MAXIMUM_AREA_SQUARE_INCHES,
      sponsorshipSubtotalUsd: CAMPAIGN_LIFETIME_MAXIMUM_SPONSORSHIP_USD,
    })
  })

  it('rounds a permanent midpoint deterministically and increases monotonically', () => {
    const midpointArea =
      (CAMPAIGN_LIFETIME_MINIMUM_AREA_SQUARE_INCHES +
        CAMPAIGN_LIFETIME_MAXIMUM_AREA_SQUARE_INCHES) /
      2
    const areas = [9, 66.65, 400, 1_096.5, 1_700, 2_184]
    const prices = areas.map(estimateCampaignLifetimeSponsorshipUsd)

    expect(estimateCampaignLifetimeSponsorshipUsd(midpointArea)).toBe(75_000)
    expect(prices).toEqual([...prices].sort((a, b) => a - b))
    expect(new Set(prices).size).toBe(prices.length)
  })

  it('clamps permanent sponsorship outside the provisional area range', () => {
    expect(estimateCampaignLifetimeSponsorshipUsd(-100)).toBe(50_000)
    expect(estimateCampaignLifetimeSponsorshipUsd(0)).toBe(50_000)
    expect(estimateCampaignLifetimeSponsorshipUsd(3_000)).toBe(100_000)
    expect(() => estimateCampaignLifetimeSponsorshipUsd(Number.NaN)).toThrow(
      /finite number/,
    )
  })

  it('keeps production separate from campaign-lifetime sponsorship', () => {
    const estimate = estimatePlacement({
      ...placement,
      term: 'campaign-lifetime',
      durationMonths: null,
    })

    expect(estimate.sponsorshipSubtotalUsd).toBe(51_325)
    expect(estimate.productionEstimateUsd).toBe(86.57)
    expect(estimate.totalEstimateUsd).toBe(51_411.57)
    expect(estimate.totalEstimateUsd).toBe(
      estimate.sponsorshipSubtotalUsd + estimate.productionEstimateUsd,
    )
  })

  it('defines campaign-lifetime as finite and keeps both terms local-only', () => {
    const disclosure = PLACEMENT_TERM_DISCLOSURES['campaign-lifetime']

    expect(disclosure).toContain('specific campaign vehicle and owner project')
    expect(disclosure).toContain('not forever')
    expect(disclosure).toContain('legal perpetuity')
    expect(disclosure).toContain('transferable right')
    for (const condition of [
      'sale or transfer',
      'retirement',
      'repaint or rewrap',
      'total loss',
      'campaign closure',
      'maintenance',
      'damage',
      'required removal or replacement',
    ]) {
      expect(disclosure).toContain(condition)
    }
    expect(disclosure).toContain('written agreement')

    for (const termDisclosure of Object.values(PLACEMENT_TERM_DISCLOSURES)) {
      expect(termDisclosure).toContain('does not provide checkout')
      expect(termDisclosure).toContain('reserve inventory')
      expect(termDisclosure).toContain('take payment')
    }
  })

  it('increases sponsorship and production cost with placement area', () => {
    const base = estimatePlacement(placement)
    const larger = estimatePlacement({
      ...placement,
      width: 0.4,
      height: 0.3,
    })
    expect(larger.monthlyRateUsd).not.toBeNull()
    expect(base.monthlyRateUsd).not.toBeNull()
    expect(larger.monthlyRateUsd!).toBeGreaterThan(base.monthlyRateUsd!)
    expect(larger.productionEstimateUsd).toBeGreaterThan(
      base.productionEstimateUsd,
    )
    expect(larger.totalEstimateUsd).toBeGreaterThan(base.totalEstimateUsd)
  })

  it('marks an undersized draft and prevents it from being added', () => {
    const undersized = { ...placement, width: 0.05, height: 0.05 }
    const estimate = estimatePlacement(undersized)

    expect(estimate.status).toBe('below-minimum-print-size')
    expect(estimate.validationIssues.map((issue) => issue.code)).toEqual([
      'below-minimum-print-width',
      'below-minimum-print-height',
    ])
    expect(() => addPlacement([], undersized)).toThrow(PlacementValidationError)
  })

  it('does not round a sub-minimum physical size into an allowed placement', () => {
    const almostThreeInchesWide = {
      ...placement,
      width: 2.996 / 43,
    }

    expect(estimatePlacement(almostThreeInchesWide)).toMatchObject({
      estimatedWidthInches: 3,
      status: 'below-minimum-print-size',
      validationIssues: [
        expect.objectContaining({ code: 'below-minimum-print-width' }),
      ],
    })
  })

  it('rejects panel overflow and a mismatched surface', () => {
    const invalid = {
      ...placement,
      x: 0.95,
      width: 0.2,
      surface: 'passenger-side' as const,
    }

    expect(validatePlacement(invalid).map((issue) => issue.code)).toEqual([
      'outside-panel-bounds',
      'surface-panel-mismatch',
    ])
  })

  it('accepts only local preview sources for image placements', () => {
    const remoteImage = {
      ...placement,
      kind: 'image' as const,
      content: 'https://example.com/logo.png',
    }
    const localImage = {
      ...remoteImage,
      content: 'blob:http://localhost/brand-preview',
    }

    expect(validatePlacement(remoteImage)).toContainEqual(
      expect.objectContaining({ code: 'non-local-image-content' }),
    )
    expect(validatePlacement(localImage)).toEqual([])
  })
})

describe('immutable placement operations', () => {
  it('adds a placement without mutating the prior snapshot', () => {
    const previous: readonly Placement[] = []
    const next = addPlacement(previous, placement)

    expect(previous).toEqual([])
    expect(next).not.toBe(previous)
    expect(next).toEqual([placement])
    expect(next[0]).not.toBe(placement)
    expect(() => addPlacement(next, placement)).toThrow(/already exists/)
  })

  it('updates a placement without changing its prior object or collection', () => {
    const previous = addPlacement([], placement)
    const next = updatePlacement(previous, placement.id, {
      x: 0.55,
    })

    expect(previous[0]).toMatchObject({ x: 0.5, durationMonths: 12 })
    expect(next).not.toBe(previous)
    expect(next[0]).not.toBe(previous[0])
    expect(next[0]).toMatchObject({ x: 0.55, durationMonths: 12 })
  })

  it('removes a placement without changing the prior collection', () => {
    const previous = addPlacement([], placement)
    const next = removePlacement(previous, placement.id)

    expect(previous).toHaveLength(1)
    expect(next).toEqual([])
    expect(next).not.toBe(previous)
    expect(() => removePlacement(next, 'missing')).toThrow(/does not exist/)
  })
})

describe('placement review and publication', () => {
  it('publishes only accepted records to the campaign renderer', () => {
    const records: readonly PlacementReviewRecord[] = [
      {
        recordId: 'review-draft',
        reviewStatus: 'draft',
        placement: { ...placement, id: 'draft-placement' },
      },
      {
        recordId: 'review-submitted',
        reviewStatus: 'submitted',
        submittedAt: '2026-08-13T20:00:00Z',
        placement: { ...placement, id: 'submitted-placement' },
      },
      {
        recordId: 'review-accepted',
        reviewStatus: 'accepted',
        submittedAt: '2026-08-13T20:00:00Z',
        reviewedAt: '2026-08-13T21:00:00Z',
        reviewReference: 'owner-review-001',
        placement: { ...placement, id: 'accepted-placement' },
      },
      {
        recordId: 'review-rejected',
        reviewStatus: 'rejected',
        submittedAt: '2026-08-13T20:00:00Z',
        reviewedAt: '2026-08-13T21:00:00Z',
        rejectionReason: 'Artwork requires revision.',
        placement: { ...placement, id: 'rejected-placement' },
      },
    ]

    expect(selectAcceptedPlacementsForRenderer(records)).toEqual([
      expect.objectContaining({ id: 'accepted-placement' }),
    ])
  })

  it('fails closed when an accepted record contains an invalid placement', () => {
    const acceptedButInvalid: PlacementReviewRecord = {
      recordId: 'review-invalid',
      reviewStatus: 'accepted',
      submittedAt: '2026-08-13T20:00:00Z',
      reviewedAt: '2026-08-13T21:00:00Z',
      reviewReference: 'owner-review-002',
      placement: { ...placement, width: 0.01 },
    }

    expect(selectAcceptedPlacementsForRenderer([acceptedButInvalid])).toEqual(
      [],
    )
  })

  it('returns renderer copies without mutating accepted review records', () => {
    const accepted: PlacementReviewRecord = {
      recordId: 'review-copy',
      reviewStatus: 'accepted',
      submittedAt: '2026-08-13T20:00:00Z',
      reviewedAt: '2026-08-13T21:00:00Z',
      reviewReference: 'owner-review-003',
      placement,
    }

    const selected = selectAcceptedPlacementsForRenderer([accepted])

    expect(selected).toEqual([placement])
    expect(selected[0]).not.toBe(accepted.placement)
    expect(accepted.placement).toBe(placement)
  })

  it('preserves an accepted campaign-lifetime term and its exact geometry', () => {
    const permanentPlacement: Placement = {
      ...placement,
      id: 'accepted-permanent-placement',
      x: 0.42,
      y: 0.58,
      width: 0.22,
      height: 0.18,
      rotationDegrees: -17,
      term: 'campaign-lifetime',
      durationMonths: null,
    }
    const accepted: PlacementReviewRecord = {
      recordId: 'review-permanent',
      reviewStatus: 'accepted',
      submittedAt: '2026-08-13T20:00:00Z',
      reviewedAt: '2026-08-13T21:00:00Z',
      reviewReference: 'owner-review-permanent-001',
      placement: permanentPlacement,
    }

    const selected = selectAcceptedPlacementsForRenderer([accepted])

    expect(selected).toEqual([permanentPlacement])
    expect(selected[0]).not.toBe(permanentPlacement)
    expect(selected[0]).toMatchObject({
      x: 0.42,
      y: 0.58,
      width: 0.22,
      height: 0.18,
      rotationDegrees: -17,
      term: 'campaign-lifetime',
      durationMonths: null,
    })
  })
})
