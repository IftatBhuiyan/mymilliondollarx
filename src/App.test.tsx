import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  FREEFORM_SURFACE_ANCHOR_REVISION,
  type PlacementSurfaceAnchor,
} from './domain/placement'
import type {
  Placement,
  PlacementUpdate,
  ProvisionalPanelId,
} from './domain/placement'

const TEST_SURFACE_ANCHOR: PlacementSurfaceAnchor = {
  schemaVersion: 1,
  vehicleView: 'closed',
  modelAssetRevision: FREEFORM_SURFACE_ANCHOR_REVISION,
  position: [0.91, 0.8, 0.42],
  normal: [1, 0, 0],
  tangent: [0, 0, 1],
  quaternion: [0, Math.SQRT1_2, 0, Math.SQRT1_2],
  projectionSize: { width: 0.4572, height: 0.2032, depth: 0.16 },
  rotationDegrees: 0,
  normalThreshold: -0.1,
  target: {
    objectName: 'mesh_0_6',
    materialName: 'Color_M08',
    faceIndex: 731,
    barycentric: [0.2, 0.3, 0.5],
  },
}

const vehicleStageRender = vi.hoisted(() => vi.fn())

vi.mock('./components/VehicleStage', () => ({
  VehicleStage: ({
    orbitEnabled,
    presentation,
    placementLayers = [],
  }: {
    orbitEnabled?: boolean
    presentation?: string
    placementLayers?: readonly {
      id: string
      panel: ProvisionalPanelId
      freeform?: boolean
      placements: readonly Placement[]
      selectedId?: string | null
      interactive?: boolean
      onSelect?: (placementId: string | null) => void
      onUpdate?: (
        placementId: string,
        update: PlacementUpdate,
        recordHistory: boolean,
      ) => void
      onDelete?: (placementId: string) => void
      onSurfaceStatus?: (message: string, kind: 'error' | 'status') => void
    }[]
  }) => {
    vehicleStageRender({ orbitEnabled, placementLayers, presentation })
    return (
      <div
        aria-label={
          presentation === 'placement'
            ? 'Interactive Model X placement preview'
            : 'Interactive Model X viewer'
        }
        data-placement-layers={placementLayers.length}
        data-placement-freeform={placementLayers[0]?.freeform}
      >
        {placementLayers.map((layer) => (
          <div data-vehicle-placement-layer={layer.panel} key={layer.id}>
            {layer.interactive && layer.selectedId ? (
              <button
                type="button"
                aria-label="Place selected branding on eligible painted bodywork"
                onClick={() => {
                  const selected = layer.placements.find(
                    (placement) => placement.id === layer.selectedId,
                  )
                  if (!selected) return
                  layer.onUpdate?.(
                    selected.id,
                    {
                      surfaceAnchor: {
                        ...TEST_SURFACE_ANCHOR,
                        projectionSize: {
                          ...TEST_SURFACE_ANCHOR.projectionSize,
                          width: (selected.requestedWidthInches ?? 18) * 0.0254,
                          height:
                            (selected.requestedHeightInches ?? 8) * 0.0254,
                        },
                      },
                    },
                    true,
                  )
                  layer.onSurfaceStatus?.(
                    'Branding placed on eligible painted bodywork.',
                    'status',
                  )
                }}
              >
                Test eligible body hit
              </button>
            ) : null}
            <div aria-label="Eligible painted bodywork placement canvas">
              {layer.placements
                .filter((placement) => placement.surfaceAnchor)
                .map((placement) => {
                  const selected = placement.id === layer.selectedId
                  return (
                    <div
                      aria-hidden={!layer.interactive}
                      aria-label={`${placement.content} surface placement`}
                      aria-pressed={layer.interactive ? selected : undefined}
                      data-height={placement.height}
                      data-placement-id={placement.id}
                      data-rotation-degrees={placement.rotationDegrees}
                      data-testid={`vehicle-placement-${placement.id}`}
                      data-width={placement.width}
                      data-x={placement.x}
                      data-y={placement.y}
                      data-surface-anchor={JSON.stringify(
                        placement.surfaceAnchor,
                      )}
                      key={placement.id}
                      role={layer.interactive ? 'button' : undefined}
                      tabIndex={layer.interactive ? 0 : -1}
                      onClick={() => layer.onSelect?.(placement.id)}
                      onPointerDown={(event) => {
                        if (!layer.interactive) return
                        event.currentTarget.dataset.startX = `${event.clientX}`
                        event.currentTarget.dataset.startY = `${event.clientY}`
                        layer.onSelect?.(placement.id)
                      }}
                      onPointerMove={(event) => {
                        if (!layer.interactive) return
                        const startX = Number(
                          event.currentTarget.dataset.startX,
                        )
                        const startY = Number(
                          event.currentTarget.dataset.startY,
                        )
                        if (
                          !Number.isFinite(startX) ||
                          !Number.isFinite(startY)
                        ) {
                          return
                        }
                        layer.onUpdate?.(
                          placement.id,
                          {
                            x: placement.x + (event.clientX - startX) / 200,
                            y: placement.y + (event.clientY - startY) / 100,
                          },
                          true,
                        )
                      }}
                    >
                      {placement.content}
                      {layer.interactive && selected ? (
                        <span
                          aria-label="Test resize branding"
                          data-testid="placement-resize-control"
                          role="button"
                          tabIndex={0}
                          onPointerDown={(event) => {
                            event.preventDefault()
                            event.stopPropagation()
                            event.currentTarget.dataset.startX = `${event.clientX}`
                            event.currentTarget.dataset.startY = `${event.clientY}`
                          }}
                          onPointerMove={(event) => {
                            event.preventDefault()
                            event.stopPropagation()
                            const startX = Number(
                              event.currentTarget.dataset.startX,
                            )
                            const startY = Number(
                              event.currentTarget.dataset.startY,
                            )
                            if (
                              !Number.isFinite(startX) ||
                              !Number.isFinite(startY)
                            ) {
                              return
                            }
                            layer.onUpdate?.(
                              placement.id,
                              {
                                height:
                                  placement.height +
                                  (2 * (event.clientY - startY)) / 100,
                                width:
                                  placement.width +
                                  (2 * (event.clientX - startX)) / 200,
                              },
                              true,
                            )
                          }}
                        />
                      ) : null}
                    </div>
                  )
                })}
            </div>
          </div>
        ))}
      </div>
    )
  },
}))

import App from './App'

const mediaQuery = {
  matches: false,
  media: '',
  onchange: null,
  addEventListener: vi.fn(),
  removeEventListener: vi.fn(),
  addListener: vi.fn(),
  removeListener: vi.fn(),
  dispatchEvent: vi.fn(),
}

describe('App', () => {
  beforeEach(() => {
    vehicleStageRender.mockClear()
    history.replaceState(null, '', '#campaign')
    vi.stubGlobal(
      'matchMedia',
      vi.fn(() => mediaQuery),
    )
    vi.stubGlobal('scrollTo', vi.fn())
  })

  afterEach(() => {
    cleanup()
    vi.unstubAllGlobals()
  })

  it('presents the truthful no-inventory campaign state', async () => {
    render(<App />)

    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: 'The Million Dollar Model X',
      }),
    ).toBeInTheDocument()
    expect(screen.getByText('$1,000,000 campaign goal')).toBeInTheDocument()
    expect(
      screen.getAllByText(
        /Placement (map in development|inventory is not yet published)/i,
      ),
    ).toHaveLength(2)
    expect(screen.queryByRole('button', { name: /Claim a spot/i })).toBeNull()
    expect(screen.queryByRole('progressbar')).toBeNull()
    expect(screen.queryByText(/Front runner/i)).toBeNull()
    expect(screen.queryByRole('button', { name: /Zone \d+/i })).toBeNull()
    expect(
      screen.queryByText('Not affiliated with Tesla or Carvana.'),
    ).toBeNull()
    expect(
      screen.getByRole('link', { name: 'Follow Iftat Bhuiyan on TikTok' }),
    ).toHaveAttribute('href', 'https://www.tiktok.com/@iftat_')
    expect(
      screen.getByRole('link', { name: 'Email Iftat Bhuiyan' }),
    ).toHaveAttribute('href', 'mailto:iftatbhuiyan100@gmail.com')
    expect(
      screen.getByRole('link', { name: 'Open Placement Studio' }),
    ).toHaveAttribute('href', '#studio')
    expect(
      screen.getByRole('link', {
        name: 'Brand my Model X in the Placement Studio',
      }),
    ).toHaveAttribute('href', '#studio')
    expect(screen.getByText('Brand my Model X')).toBeInTheDocument()
    expect(screen.getByText('Put your brand in motion')).toBeInTheDocument()

    const infoButton = screen.getByRole('button', {
      name: 'How Model X sponsorship works',
    })
    expect(infoButton).toHaveAttribute('aria-expanded', 'false')
    fireEvent.click(infoButton)
    expect(infoButton).toHaveAttribute('aria-expanded', 'true')
    expect(
      screen.getByRole('heading', { name: 'How sponsorship works' }),
    ).toBeInTheDocument()
    expect(screen.getByText(/deep-blue wrap/i)).toBeInTheDocument()
    expect(
      screen.getByText(/standard planning term is 12 months/i),
    ).toBeInTheDocument()
    expect(
      screen.getByText(/operational life of this specific campaign vehicle/i),
    ).toBeInTheDocument()
    expect(
      screen.getByText(/\$1,000,000 in gross sponsorship sales/i),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: 'Contact me to work out the details' }),
    ).toHaveAttribute(
      'href',
      'mailto:iftatbhuiyan100@gmail.com?subject=Million%20Dollar%20Model%20X%20sponsorship',
    )

    fireEvent.click(
      screen.getByRole('button', { name: 'Close sponsorship information' }),
    )
    expect(
      screen.queryByRole('heading', { name: 'How sponsorship works' }),
    ).toBeNull()

    fireEvent.click(infoButton)
    fireEvent.keyDown(window, { key: 'Escape' })
    expect(
      screen.queryByRole('heading', { name: 'How sponsorship works' }),
    ).toBeNull()
  })

  it('opens the local Placement Studio and returns to the campaign', async () => {
    render(<App />)

    fireEvent.click(
      screen.getByRole('link', { name: /Create a branding mockup/i }),
    )
    window.dispatchEvent(new HashChangeEvent('hashchange'))

    const studioHeading = await screen.findByRole('heading', {
      level: 1,
      name: 'Placement Studio',
    })
    expect(studioHeading).toHaveFocus()
    expect(document.title).toBe('Placement Studio · Million Dollar Model X')
    expect(
      screen.getByText(/Your artwork stays in this tab/i),
    ).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /accept/i })).toBeNull()
    expect(
      screen.queryByRole('button', { name: /pay|checkout|reserve/i }),
    ).toBeNull()
    expect(
      screen.getByRole('link', { name: 'Placement Studio' }),
    ).toHaveAttribute('aria-current', 'page')

    fireEvent.click(screen.getByRole('link', { name: 'Back to campaign' }))
    window.dispatchEvent(new HashChangeEvent('hashchange'))

    await waitFor(() =>
      expect(
        screen.getByRole('heading', {
          level: 1,
          name: 'The Million Dollar Model X',
        }),
      ).toHaveFocus(),
    )
    expect(document.title).toBe('Million Dollar Model X')
  })

  it('supports Credits deep-link navigation and browser-style return', async () => {
    render(<App />)

    fireEvent.click(screen.getByRole('link', { name: 'Credits' }))
    window.dispatchEvent(new HashChangeEvent('hashchange'))

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Credits' }),
    ).toHaveFocus()
    expect(document.title).toBe('Credits · Million Dollar Model X')

    fireEvent.click(screen.getByRole('link', { name: 'Back to campaign' }))
    window.dispatchEvent(new HashChangeEvent('hashchange'))

    await waitFor(() =>
      expect(
        screen.getByRole('heading', {
          level: 1,
          name: 'The Million Dollar Model X',
        }),
      ).toHaveFocus(),
    )
    expect(document.title).toBe('Million Dollar Model X')
  })

  it('publishes and clears a clearly local demo placement on the campaign car', async () => {
    render(<App />)

    fireEvent.click(screen.getByRole('link', { name: 'Open Placement Studio' }))
    window.dispatchEvent(new HashChangeEvent('hashchange'))

    await screen.findByRole('heading', { level: 1, name: 'Placement Studio' })
    fireEvent.click(screen.getByRole('button', { name: 'Move branding' }))
    fireEvent.change(screen.getByRole('textbox', { name: 'Branding text' }), {
      target: { value: 'DEMO BRAND' },
    })
    fireEvent.change(
      screen.getByRole('spinbutton', { name: 'Requested width (in)' }),
      {
        target: { value: '10.75' },
      },
    )
    fireEvent.change(
      screen.getByRole('spinbutton', { name: 'Requested height (in)' }),
      {
        target: { value: '7.75' },
      },
    )
    fireEvent.click(screen.getByRole('button', { name: 'Add to proposal' }))

    const showOnCampaign = screen.getByRole('button', {
      name: /Show selected on campaign/i,
    })
    expect(showOnCampaign).toBeDisabled()
    expect(screen.queryByTestId('vehicle-placement-proposal-1')).toBeNull()

    fireEvent.click(
      screen.getByRole('button', {
        name: 'Place selected branding on eligible painted bodywork',
      }),
    )
    expect(showOnCampaign).toBeEnabled()

    const rotationInput = screen.getByRole('spinbutton', {
      name: 'Rotation (deg)',
    })
    expect(rotationInput).toBeVisible()
    fireEvent.change(rotationInput, { target: { value: '37' } })

    const studioStageCall = [...vehicleStageRender.mock.calls]
      .reverse()
      .find(
        ([props]) =>
          props.presentation === 'placement' &&
          props.placementLayers[0]?.placements[0]?.rotationDegrees === 37,
      )
    const studioPlacement =
      studioStageCall?.[0].placementLayers[0]?.placements[0]
    expect(studioPlacement).toMatchObject({
      requestedHeightInches: 7.75,
      requestedWidthInches: 10.75,
      rotationDegrees: 37,
      surfaceAnchor: {
        ...TEST_SURFACE_ANCHOR,
        projectionSize: {
          ...TEST_SURFACE_ANCHOR.projectionSize,
          height: 7.75 * 0.0254,
          width: 10.75 * 0.0254,
        },
        rotationDegrees: 37,
      },
    })

    fireEvent.click(showOnCampaign)
    window.dispatchEvent(new HashChangeEvent('hashchange'))

    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: 'The Million Dollar Model X',
      }),
    ).toBeInTheDocument()
    expect(screen.getByText('Local demo · 1 placement')).toBeInTheDocument()
    expect(screen.getByLabelText('Interactive Model X viewer')).toHaveAttribute(
      'data-placement-layers',
      '1',
    )
    expect(screen.getByLabelText('Interactive Model X viewer')).toHaveAttribute(
      'data-placement-freeform',
      'true',
    )
    const campaignPlacementNode = screen.getByTestId(
      'vehicle-placement-proposal-1',
    )
    expect(campaignPlacementNode).toHaveAttribute(
      'data-surface-anchor',
      JSON.stringify(studioPlacement?.surfaceAnchor),
    )
    expect(campaignPlacementNode).toHaveAttribute('data-rotation-degrees', '37')

    const campaignStageCall = [...vehicleStageRender.mock.calls]
      .reverse()
      .find(
        ([props]) =>
          props.presentation !== 'placement' &&
          props.placementLayers.length === 1,
      )
    const campaignPlacement =
      campaignStageCall?.[0].placementLayers[0]?.placements[0]
    expect(campaignPlacement).toEqual(studioPlacement)

    fireEvent.click(screen.getByRole('button', { name: 'Doors open' }))
    expect(
      screen.getByText('Local demo · 1 placement · closed view only'),
    ).toBeVisible()
    expect(screen.getByLabelText('Interactive Model X viewer')).toHaveAttribute(
      'data-placement-layers',
      '0',
    )
    fireEvent.click(screen.getByRole('button', { name: 'View placement' }))
    expect(
      screen.getByRole('button', { name: 'Doors closed' }),
    ).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByLabelText('Interactive Model X viewer')).toHaveAttribute(
      'data-placement-layers',
      '1',
    )

    fireEvent.click(screen.getByRole('button', { name: 'Clear demo' }))
    expect(screen.queryByText('Local demo · 1 placement')).toBeNull()
    expect(screen.getByLabelText('Interactive Model X viewer')).toHaveAttribute(
      'data-placement-layers',
      '0',
    )
  })
})
