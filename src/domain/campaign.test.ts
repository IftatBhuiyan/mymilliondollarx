import { describe, expect, it } from 'vitest'

import {
  assertValidCampaign,
  deriveAvailableZones,
  deriveCompletionPercentage,
  deriveFrontRunner,
  derivePaidTotal,
  deriveRemaining,
  validateCampaignInvariants,
  type CampaignFixture,
} from './campaign'
import { fixtureCampaign } from './fixtures'

describe('campaign fixture', () => {
  it('maps exactly 1,000 road pixels to $1,000,000 of inventory', () => {
    expect(
      fixtureCampaign.zones.reduce(
        (total, zone) => total + zone.roadPixelCount,
        0,
      ),
    ).toBe(1_000)
    expect(
      fixtureCampaign.zones.reduce((total, zone) => total + zone.priceUsd, 0),
    ).toBe(1_000_000)
    expect(fixtureCampaign.zones).toHaveLength(10)
  })

  it('derives the approved public counter from the canonical ledger', () => {
    expect(derivePaidTotal(fixtureCampaign.ledger)).toBe(120_500)
    expect(deriveRemaining(fixtureCampaign.ledger)).toBe(879_500)
    expect(deriveCompletionPercentage(fixtureCampaign.ledger)).toBe(12.05)
  })

  it('makes ACR Partners in zone 03 the $17,000 front runner', () => {
    const frontRunner = deriveFrontRunner(
      fixtureCampaign.sponsors,
      fixtureCampaign.ledger,
    )

    expect(frontRunner).toMatchObject({
      id: 'sponsor-acr-partners',
      name: 'ACR PARTNERS',
      zoneId: 'zone-03',
      paidAmountUsd: 17_000,
    })
  })

  it('returns zone 07 as the available $25,000 front-passenger-door placement', () => {
    expect(deriveAvailableZones(fixtureCampaign.zones)).toEqual([
      expect.objectContaining({
        id: 'zone-07',
        roadPixelCount: 25,
        priceUsd: 25_000,
        vehicleLocation: 'FRONT PASSENGER DOOR',
      }),
    ])
  })

  it('passes every campaign invariant', () => {
    expect(validateCampaignInvariants(fixtureCampaign)).toEqual([])
    expect(() => assertValidCampaign(fixtureCampaign)).not.toThrow()
  })

  it('rejects non-HTTPS sponsor destinations', () => {
    const unsafeCampaign: CampaignFixture = {
      ...fixtureCampaign,
      sponsors: fixtureCampaign.sponsors.map((sponsor) =>
        sponsor.id === 'sponsor-acr-partners'
          ? { ...sponsor, destinationUrl: 'http://example.com/acr' }
          : sponsor,
      ),
    }

    expect(validateCampaignInvariants(unsafeCampaign)).toContain(
      'sponsor-acr-partners destination must be a valid HTTPS URL.',
    )
    expect(() => assertValidCampaign(unsafeCampaign)).toThrow(
      /destination must be a valid HTTPS URL/,
    )
  })

  it('rejects inventory arithmetic drift', () => {
    const invalidCampaign: CampaignFixture = {
      ...fixtureCampaign,
      zones: fixtureCampaign.zones.map((zone) =>
        zone.id === 'zone-07' ? { ...zone, roadPixelCount: 24 } : zone,
      ),
    }

    expect(validateCampaignInvariants(invalidCampaign)).toEqual(
      expect.arrayContaining([
        'Zone inventory must total exactly 1,000 road pixels.',
        'zone-07 price must equal its road-pixel count times $1,000.',
      ]),
    )
  })
})
