import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useEffect } from 'react'
import {
  FREEFORM_SURFACE_ANCHOR_REVISION,
  type PlacementSurfaceAnchor,
} from '../domain/placement'
import type {
  Placement,
  PlacementUpdate,
  ProvisionalPanelId,
} from '../domain/placement'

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

let autoAnchorMode: 'disabled' | 'fallback' | 'success' = 'disabled'
const autoAnchorAttempts = new Set<string>()

vi.mock('./VehicleStage', () => ({
  VehicleStage: ({
    orbitEnabled,
    placementLayers = [],
    presentation,
    previewSurface,
  }: {
    orbitEnabled?: boolean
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
    presentation?: string
    previewSurface?: string
  }) => {
    const freeformLayer = placementLayers.find((layer) => layer.freeform)
    const selectedPlacement = freeformLayer?.placements.find(
      (placement) => placement.id === freeformLayer.selectedId,
    )

    useEffect(() => {
      if (
        autoAnchorMode === 'disabled' ||
        !freeformLayer?.interactive ||
        !selectedPlacement ||
        selectedPlacement.surfaceAnchor ||
        autoAnchorAttempts.has(selectedPlacement.id)
      ) {
        return
      }
      autoAnchorAttempts.add(selectedPlacement.id)
      if (autoAnchorMode === 'fallback') {
        freeformLayer.onSurfaceStatus?.(
          'Move the camera until painted bodywork is visible, then click the car to place the artwork.',
          'status',
        )
        return
      }
      freeformLayer.onUpdate?.(
        selectedPlacement.id,
        {
          surfaceAnchor: {
            ...TEST_SURFACE_ANCHOR,
            projectionSize: {
              ...TEST_SURFACE_ANCHOR.projectionSize,
              width: (selectedPlacement.requestedWidthInches ?? 18) * 0.0254,
              height: (selectedPlacement.requestedHeightInches ?? 8) * 0.0254,
            },
          },
        },
        true,
      )
      freeformLayer.onSurfaceStatus?.(
        'Artwork was placed on visible painted bodywork. Drag it to choose a different eligible location.',
        'status',
      )
    }, [freeformLayer, selectedPlacement])

    return (
      <div
        aria-label={
          presentation === 'placement'
            ? 'Interactive Model X placement preview'
            : 'Interactive Model X viewer'
        }
        data-orbit-enabled={orbitEnabled}
        data-placement-layer-count={placementLayers.length}
        data-placement-panel={placementLayers[0]?.panel}
        data-placement-freeform={placementLayers[0]?.freeform}
        data-preview-surface={previewSurface}
      >
        {placementLayers.map((layer) => (
          <div
            data-layer-interactive={layer.interactive}
            data-vehicle-placement-layer={layer.panel}
            key={layer.id}
          >
            {layer.interactive && layer.selectedId ? (
              <div>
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
                            width:
                              (selected.requestedWidthInches ?? 18) * 0.0254,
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
                  Test eligible painted body hit
                </button>
                {['glass', 'wheel', 'lamp'].map((surface) => (
                  <button
                    type="button"
                    aria-label={`Try to place branding on ${surface}`}
                    key={surface}
                    onClick={() =>
                      layer.onSurfaceStatus?.(
                        'Choose painted exterior bodywork. Glass, lamps, wheels, brakes, and camera or sensor areas are excluded.',
                        'error',
                      )
                    }
                  >
                    Test rejected {surface} hit
                  </button>
                ))}
              </div>
            ) : null}
            <div
              aria-label="Eligible painted bodywork placement canvas"
              data-panel={layer.panel}
            >
              {layer.placements
                .filter((placement) => placement.surfaceAnchor)
                .map((placement) => {
                  const selected = placement.id === layer.selectedId
                  return (
                    <div
                      aria-hidden={!layer.interactive}
                      aria-label={`${placement.kind === 'image' ? 'Uploaded artwork' : placement.content} surface placement`}
                      aria-pressed={layer.interactive ? selected : undefined}
                      data-testid="placement-layer-mark"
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
                      {placement.kind === 'image' ? (
                        <img alt="" src={placement.content} />
                      ) : (
                        placement.content
                      )}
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

import { PlacementStudioPage } from './PlacementStudioPage'
import { pngSignature, webpSignature } from '../test/artworkFixtures'

const NativeURL = URL
let nextObjectUrl = 0
const createObjectURL = vi.fn(() => `blob:local-brand-art-${++nextObjectUrl}`)
const revokeObjectURL = vi.fn()
const closeImageBitmap = vi.fn()
const createImageBitmap = vi.fn(async () => ({
  close: closeImageBitmap,
  height: 180,
  width: 320,
}))

describe('PlacementStudioPage', () => {
  beforeEach(() => {
    autoAnchorMode = 'disabled'
    autoAnchorAttempts.clear()
    nextObjectUrl = 0
    class LocalPreviewURL extends NativeURL {
      static createObjectURL = createObjectURL
      static revokeObjectURL = revokeObjectURL
    }

    vi.stubGlobal('URL', LocalPreviewURL)
    vi.stubGlobal('createImageBitmap', createImageBitmap)
  })

  afterEach(() => {
    cleanup()
    vi.clearAllMocks()
    vi.unstubAllGlobals()
  })

  it('focuses the page title and keeps the proposal boundary explicit', () => {
    render(<PlacementStudioPage />)

    const heading = screen.getByRole('heading', {
      level: 1,
      name: 'Placement Studio',
    })

    expect(heading).toHaveFocus()
    expect(screen.getByText('Local only · no upload')).toBeInTheDocument()
    expect(
      screen.getByText(/Your artwork stays in this tab/i),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'A draft is not a live placement' }),
    ).toBeInTheDocument()
    expect(
      screen.queryByRole('button', {
        name: /accept|approve|checkout|pay|publish|reserve|submit/i,
      }),
    ).toBeNull()
    expect(
      screen.getByRole('button', { name: /Show selected on campaign/i }),
    ).toBeDisabled()
    expect(screen.getByText('Local demo only · not approval')).toBeVisible()
    expect(screen.queryByText(/fixed 3D view/i)).toBeNull()
    expect(screen.getByText(/interactive 3D preview/i)).toBeInTheDocument()
  })

  it('keeps a new draft unanchored until an eligible body hit, then publishes its exact anchor', () => {
    const publishDemoPlacement = vi.fn()
    const originalHash = window.location.hash
    render(
      <PlacementStudioPage onPublishDemoPlacement={publishDemoPlacement} />,
    )

    fireEvent.change(screen.getByRole('textbox', { name: 'Branding text' }), {
      target: { value: 'DEMO MARK' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Move branding' }))
    fireEvent.click(screen.getByRole('button', { name: 'Add to proposal' }))

    expect(screen.queryByTestId('placement-layer-mark')).toBeNull()
    expect(
      screen.getByText('Choose a painted location on the car'),
    ).toBeVisible()
    const showOnCampaign = screen.getByRole('button', {
      name: /Show selected on campaign/i,
    })
    expect(showOnCampaign).toBeDisabled()

    fireEvent.click(
      screen.getByRole('button', {
        name: 'Place selected branding on eligible painted bodywork',
      }),
    )
    expect(showOnCampaign).toBeEnabled()
    expect(screen.getByTestId('placement-layer-mark')).toHaveAccessibleName(
      'DEMO MARK surface placement',
    )
    fireEvent.click(showOnCampaign)

    expect(publishDemoPlacement).toHaveBeenCalledTimes(1)
    expect(publishDemoPlacement).toHaveBeenCalledWith(
      expect.objectContaining({
        content: 'DEMO MARK',
        requestedHeightInches: 8,
        requestedWidthInches: 18,
        surfaceAnchor: TEST_SURFACE_ANCHOR,
      }),
    )
    expect(window.location.hash).toBe('#campaign')
    window.location.hash = originalHash
  })

  it('synchronizes requested size and rotation into the anchored projector record', () => {
    const publishDemoPlacement = vi.fn()
    const originalHash = window.location.hash
    render(
      <PlacementStudioPage onPublishDemoPlacement={publishDemoPlacement} />,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Move branding' }))
    fireEvent.change(screen.getByRole('textbox', { name: 'Branding text' }), {
      target: { value: 'TRANSFORMED MARK' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Add to proposal' }))
    fireEvent.click(
      screen.getByRole('button', {
        name: 'Place selected branding on eligible painted bodywork',
      }),
    )

    fireEvent.change(
      screen.getByRole('spinbutton', { name: 'Requested width (in)' }),
      {
        target: { value: '20' },
      },
    )
    fireEvent.change(
      screen.getByRole('spinbutton', { name: 'Requested height (in)' }),
      {
        target: { value: '10' },
      },
    )

    const rotationInput = screen.getByRole('spinbutton', {
      name: 'Rotation (deg)',
    })
    expect(rotationInput).toBeVisible()
    fireEvent.change(rotationInput, { target: { value: '37' } })

    fireEvent.click(
      screen.getByRole('button', { name: /Show selected on campaign/i }),
    )

    expect(publishDemoPlacement).toHaveBeenCalledTimes(1)
    const published = publishDemoPlacement.mock.calls[0]?.[0]
    expect(published?.requestedWidthInches).toBe(20)
    expect(published?.requestedHeightInches).toBe(10)
    expect(published?.rotationDegrees).toBe(37)
    expect(published?.surfaceAnchor).toMatchObject({
      ...TEST_SURFACE_ANCHOR,
      projectionSize: {
        depth: expect.any(Number),
        width: 20 * 0.0254,
        height: 10 * 0.0254,
      },
      rotationDegrees: 37,
    })
    expect(published?.content).toBe('TRANSFORMED MARK')
    window.location.hash = originalHash
  })

  it.each(['glass', 'wheel', 'lamp'])(
    'rejects a closest %s hit and surfaces the exclusion accessibly',
    (surface) => {
      const publishDemoPlacement = vi.fn()
      render(
        <PlacementStudioPage onPublishDemoPlacement={publishDemoPlacement} />,
      )

      fireEvent.click(screen.getByRole('button', { name: 'Move branding' }))
      fireEvent.click(screen.getByRole('button', { name: 'Add to proposal' }))
      fireEvent.click(
        screen.getByRole('button', {
          name: `Try to place branding on ${surface}`,
        }),
      )

      expect(screen.getByRole('alert')).toHaveTextContent(
        /Choose painted exterior bodywork.*Glass, lamps, wheels, brakes/i,
      )
      expect(screen.queryByTestId('placement-layer-mark')).toBeNull()
      expect(
        screen.getByRole('button', { name: /Show selected on campaign/i }),
      ).toBeDisabled()
      expect(publishDemoPlacement).not.toHaveBeenCalled()
    },
  )

  it('opens with car orbit enabled and exposes an explicit branding tool', () => {
    render(<PlacementStudioPage />)

    const moveCar = screen.getByRole('button', { name: 'Move car' })
    const moveBranding = screen.getByRole('button', {
      name: 'Move branding',
    })
    const vehicle = screen.getByLabelText(
      'Interactive Model X placement preview',
    )

    expect(moveCar).toHaveAttribute('aria-pressed', 'true')
    expect(moveBranding).toHaveAttribute('aria-pressed', 'false')
    expect(vehicle).toHaveAttribute('data-orbit-enabled', 'true')

    fireEvent.click(moveBranding)

    expect(moveCar).toHaveAttribute('aria-pressed', 'false')
    expect(moveBranding).toHaveAttribute('aria-pressed', 'true')
    expect(vehicle).toHaveAttribute('data-orbit-enabled', 'false')
  })

  it('adds text branding to both the visible preview and draft proposal', () => {
    render(<PlacementStudioPage />)

    fireEvent.click(screen.getByRole('button', { name: 'Move branding' }))
    fireEvent.change(screen.getByRole('textbox', { name: 'Branding text' }), {
      target: { value: 'NORTHSTAR' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Add to proposal' }))

    const proposal = screen.getByRole('region', { name: 'Draft proposal' })
    expect(
      within(proposal).getByRole('button', {
        name: /^NORTHSTAR.*Choose a painted location on the car$/,
      }),
    ).toBeInTheDocument()
    expect(screen.queryByTestId('placement-layer-mark')).toBeNull()

    fireEvent.click(
      screen.getByRole('button', {
        name: 'Place selected branding on eligible painted bodywork',
      }),
    )
    expect(
      screen.getByRole('button', {
        name: 'NORTHSTAR surface placement',
      }),
    ).toHaveAttribute('aria-pressed', 'true')
    expect(
      within(proposal).getByRole('button', {
        name: /^NORTHSTAR.*Placed on painted bodywork$/,
      }),
    ).toBeInTheDocument()
    expect(
      screen.getByLabelText('Interactive Model X placement preview'),
    ).toHaveAttribute('data-placement-layer-count', '1')
  })

  it('updates the live estimate without exposing any panel or surface selector', () => {
    render(<PlacementStudioPage />)

    const estimate = screen.getByRole('region', { name: 'Proposal estimate' })
    expect(within(estimate).getByText('18 × 8 in')).toBeInTheDocument()
    expect(within(estimate).getByText('$14,500')).toBeInTheDocument()

    fireEvent.change(
      screen.getByRole('spinbutton', { name: 'Requested width (in)' }),
      {
        target: { value: '30' },
      },
    )
    fireEvent.change(
      screen.getByRole('spinbutton', { name: 'Requested height (in)' }),
      {
        target: { value: '12' },
      },
    )

    expect(within(estimate).getByText('30 × 12 in')).toBeInTheDocument()
    expect(within(estimate).getByText('2.5 sq ft')).toBeInTheDocument()
    expect(within(estimate).getByText('$36,138')).toBeInTheDocument()

    expect(
      screen.queryByRole('combobox', { name: /panel|surface/i }),
    ).toBeNull()
    expect(screen.queryByText(/Illustrative panel/i)).toBeNull()
    expect(
      screen.getByLabelText('Interactive Model X placement preview'),
    ).toHaveAttribute('data-placement-freeform', 'true')
    expect(
      screen.getByLabelText('Eligible painted bodywork placement canvas'),
    ).toBeInTheDocument()
  })

  it('offers a finite campaign-lifetime estimate without calling it forever', () => {
    render(<PlacementStudioPage />)

    fireEvent.change(screen.getByRole('combobox', { name: 'Placement term' }), {
      target: { value: 'campaign-lifetime' },
    })

    const estimate = screen.getByRole('region', { name: 'Proposal estimate' })
    expect(
      within(estimate).getByText('Campaign vehicle lifetime'),
    ).toBeVisible()
    expect(
      within(estimate).getByText('Permanent sponsorship estimate'),
    ).toBeVisible()
    expect(within(estimate).getByText('$53,103')).toBeVisible()
    expect(within(estimate).getByText('$53,203')).toBeVisible()
    expect(within(estimate).getByText(/not forever/i)).toBeVisible()
  })

  it('supports selecting, deleting, undoing, and clearing draft placements', () => {
    render(<PlacementStudioPage />)

    fireEvent.click(screen.getByRole('button', { name: 'Move branding' }))
    const brandingText = screen.getByRole('textbox', {
      name: 'Branding text',
    })
    const add = screen.getByRole('button', { name: 'Add to proposal' })

    fireEvent.change(brandingText, { target: { value: 'ALPHA' } })
    fireEvent.click(add)
    fireEvent.change(brandingText, { target: { value: 'BETA' } })
    fireEvent.click(add)

    const proposal = screen.getByRole('region', { name: 'Draft proposal' })
    const alpha = within(proposal).getByRole('button', {
      name: /^ALPHA.*Choose a painted location on the car$/,
    })
    fireEvent.click(alpha)

    fireEvent.click(screen.getByRole('button', { name: 'Delete selected' }))
    expect(
      within(proposal).queryByRole('button', {
        name: /^ALPHA/,
      }),
    ).toBeNull()
    expect(
      within(proposal).getByRole('button', {
        name: /^BETA.*Choose a painted location on the car$/,
      }),
    ).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Undo' }))
    expect(
      within(proposal).getByRole('button', {
        name: /^ALPHA.*Choose a painted location on the car$/,
      }),
    ).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Clear' }))
    expect(screen.getByText('No branding added yet.')).toBeInTheDocument()
    expect(
      within(proposal).queryByRole('button', {
        name: /^BETA/,
      }),
    ).toBeNull()
  })

  it('automatically enters Move Branding, anchors decoded artwork, and renders its pixels immediately after add', async () => {
    autoAnchorMode = 'success'
    const publishDemoPlacement = vi.fn()
    const { container } = render(
      <PlacementStudioPage onPublishDemoPlacement={publishDemoPlacement} />,
    )

    fireEvent.click(screen.getByRole('radio', { name: 'Image / icon' }))
    const acceptedArtwork = new File([pngSignature], 'brand.png', {
      type: 'image/png',
    })
    fireEvent.change(screen.getByLabelText(/Choose local artwork/i), {
      target: { files: [acceptedArtwork] },
    })
    await screen.findByRole('img', { name: 'Local preview of brand.png' })

    fireEvent.click(screen.getByRole('button', { name: 'Add to proposal' }))

    await waitFor(() =>
      expect(
        screen.getByRole('button', { name: 'Move branding' }),
      ).toHaveAttribute('aria-pressed', 'true'),
    )
    expect(
      await screen.findByRole('button', {
        name: 'Uploaded artwork surface placement',
      }),
    ).toBeInTheDocument()
    expect(
      container.querySelector('img[src="blob:local-brand-art-2"]'),
    ).toBeInTheDocument()
    expect(screen.getByText('Placed on painted bodywork')).toBeVisible()
    expect(
      screen.getByRole('button', { name: /Show selected on campaign/i }),
    ).toBeEnabled()
    expect(publishDemoPlacement).not.toHaveBeenCalled()
  })

  it('keeps publish disabled and announces click-needed fallback when no visible eligible candidate exists', async () => {
    autoAnchorMode = 'fallback'
    const publishDemoPlacement = vi.fn()
    render(
      <PlacementStudioPage onPublishDemoPlacement={publishDemoPlacement} />,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Add to proposal' }))

    await waitFor(() =>
      expect(
        screen.getByRole('button', { name: 'Move branding' }),
      ).toHaveAttribute('aria-pressed', 'true'),
    )
    expect(
      await screen.findByText(
        /Move the camera until painted bodywork is visible, then click the car to place the artwork/i,
      ),
    ).toBeInTheDocument()
    expect(screen.queryByRole('alert')).toBeNull()
    expect(screen.queryByTestId('placement-layer-mark')).toBeNull()
    expect(
      screen.getByRole('button', { name: /Show selected on campaign/i }),
    ).toBeDisabled()
    expect(publishDemoPlacement).not.toHaveBeenCalled()
  })

  it('decodes image files, previews their pixels, and revokes local URLs', async () => {
    const { container, unmount } = render(<PlacementStudioPage />)

    fireEvent.click(screen.getByRole('button', { name: 'Move branding' }))
    fireEvent.click(screen.getByRole('radio', { name: 'Image / icon' }))
    const artworkInput = screen.getByLabelText(/Choose local artwork/i)
    const unsupportedArtwork = new File(['<svg />'], 'brand.svg', {
      type: 'image/svg+xml',
    })

    fireEvent.change(artworkInput, {
      target: { files: [unsupportedArtwork] },
    })

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Choose a PNG, JPEG',
    )
    expect(createObjectURL).not.toHaveBeenCalled()

    const acceptedArtwork = new File([pngSignature], 'brand.png', {
      type: 'image/png',
    })
    fireEvent.change(artworkInput, {
      target: { files: [acceptedArtwork] },
    })

    await waitFor(() =>
      expect(createImageBitmap).toHaveBeenCalledWith(acceptedArtwork, {
        imageOrientation: 'from-image',
      }),
    )
    expect(closeImageBitmap).toHaveBeenCalledTimes(1)
    expect(createObjectURL).toHaveBeenCalledWith(acceptedArtwork)
    expect(screen.getByText('brand.png')).toBeInTheDocument()
    expect(
      screen.getByRole('img', { name: 'Local preview of brand.png' }),
    ).toHaveAttribute('src', 'blob:local-brand-art-1')
    expect(screen.getByText(/320 × 180 px/i)).toBeVisible()

    fireEvent.click(screen.getByRole('button', { name: 'Add to proposal' }))
    expect(
      container.querySelector('img[src="blob:local-brand-art-2"]'),
    ).toBeNull()
    fireEvent.click(
      screen.getByRole('button', {
        name: 'Place selected branding on eligible painted bodywork',
      }),
    )
    expect(
      screen.getByRole('button', {
        name: 'Uploaded artwork surface placement',
      }),
    ).toBeInTheDocument()
    expect(
      container.querySelector('img[src="blob:local-brand-art-2"]'),
    ).toBeInTheDocument()

    expect(revokeObjectURL).not.toHaveBeenCalled()
    unmount()
    expect(revokeObjectURL).toHaveBeenCalledTimes(2)
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:local-brand-art-1')
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:local-brand-art-2')
  })

  it('rejects corrupt image bytes without mutating the draft', async () => {
    createImageBitmap.mockRejectedValueOnce(new Error('decode failed'))
    render(<PlacementStudioPage />)

    fireEvent.click(screen.getByRole('radio', { name: 'Image / icon' }))
    fireEvent.change(screen.getByLabelText(/Choose local artwork/i), {
      target: {
        files: [
          new File([webpSignature], 'broken.webp', { type: 'image/webp' }),
        ],
      },
    })

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'could not be decoded',
    )
    expect(screen.getByText('No branding added yet.')).toBeVisible()
    expect(createObjectURL).not.toHaveBeenCalled()
  })
})
