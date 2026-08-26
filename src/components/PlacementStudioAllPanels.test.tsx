import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  FREEFORM_SURFACE_ANCHOR_REVISION,
  type Placement,
  type PlacementSurfaceAnchor,
  type PlacementUpdate,
  type ProvisionalPanelId,
} from '../domain/placement'

const TEST_SURFACE_ANCHOR: PlacementSurfaceAnchor = {
  schemaVersion: 1,
  vehicleView: 'closed',
  modelAssetRevision: FREEFORM_SURFACE_ANCHOR_REVISION,
  position: [0.96, 0.78, 0.43],
  normal: [1, 0, 0],
  tangent: [0, 1, 0],
  quaternion: [0, 0, 0, 1],
  projectionSize: {
    width: 0.61,
    height: 0.24,
    depth: 0.08,
  },
  rotationDegrees: -17,
  normalThreshold: 0.42,
  target: {
    objectName: 'Tesla_Model_X_closed',
    materialName: 'Color_M08',
    faceIndex: 1942,
    barycentric: [0.2, 0.3, 0.5],
  },
}

vi.mock('./VehicleStage', () => ({
  VehicleStage: ({
    placementLayers = [],
  }: {
    placementLayers?: readonly {
      id: string
      panel: ProvisionalPanelId
      placements: readonly Placement[]
      selectedId?: string | null
      onUpdate?: (
        placementId: string,
        update: PlacementUpdate,
        recordHistory: boolean,
      ) => void
    }[]
  }) => (
    <div aria-label="Interactive Model X placement preview">
      {placementLayers.map((layer) => (
        <div
          data-layer-id={layer.id}
          data-panel={layer.panel}
          data-testid="free-surface-vehicle-layer"
          key={layer.id}
        >
          {layer.placements.map((placement) => (
            <button
              data-anchor-state={
                placement.surfaceAnchor ? 'anchored' : 'unanchored'
              }
              data-selected={placement.id === layer.selectedId || undefined}
              data-testid={`apply-test-anchor-${placement.id}`}
              key={placement.id}
              type="button"
              onClick={() =>
                layer.onUpdate?.(
                  placement.id,
                  {
                    surfaceAnchor: TEST_SURFACE_ANCHOR,
                    height: 0.3,
                    rotationDegrees: -17,
                    requestedHeightInches: 9.5,
                    requestedWidthInches: 24,
                    width: 0.2,
                    x: 0.61,
                    y: 0.42,
                  },
                  true,
                )
              }
            >
              {placement.content}
            </button>
          ))}
        </div>
      ))}
    </div>
  ),
}))

import { PlacementStudioPage } from './PlacementStudioPage'

afterEach(cleanup)

describe('Placement Studio free-surface proposals', () => {
  it('removes panel selection and presents one free-surface placement layer', () => {
    render(<PlacementStudioPage />)

    expect(
      screen.queryByRole('combobox', { name: /illustrative panel|surface/i }),
    ).not.toBeInTheDocument()
    const layers = screen.getAllByTestId('free-surface-vehicle-layer')
    expect(layers).toHaveLength(1)
    expect(layers[0]).toHaveAttribute('data-layer-id', 'studio-free-surface')
  })

  it('adds an unanchored selected draft that asks for a painted location', () => {
    render(<PlacementStudioPage />)

    fireEvent.change(screen.getByRole('textbox', { name: 'Branding text' }), {
      target: { value: 'FREEFORM MARK' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Add to proposal' }))

    const mark = screen.getByTestId('apply-test-anchor-proposal-1')
    expect(mark).toHaveAttribute('data-selected', 'true')
    expect(mark).toHaveAttribute('data-anchor-state', 'unanchored')
    expect(
      screen.getByText('Choose a painted location on the car'),
    ).toBeVisible()
  })

  it('keeps publishing disabled until anchored and publishes the exact anchor record', () => {
    const onPublishDemoPlacement = vi.fn()
    const originalHash = window.location.hash
    render(
      <PlacementStudioPage onPublishDemoPlacement={onPublishDemoPlacement} />,
    )

    fireEvent.change(screen.getByRole('textbox', { name: 'Branding text' }), {
      target: { value: 'CURVED MARK' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Add to proposal' }))

    const publishButton = screen.getByRole('button', {
      name: /Show selected on campaign/i,
    })
    expect(publishButton).toBeDisabled()
    expect(onPublishDemoPlacement).not.toHaveBeenCalled()

    fireEvent.click(screen.getByTestId('apply-test-anchor-proposal-1'))
    expect(publishButton).toBeEnabled()
    fireEvent.click(publishButton)

    expect(onPublishDemoPlacement).toHaveBeenCalledTimes(1)
    expect(onPublishDemoPlacement).toHaveBeenCalledWith({
      id: 'proposal-1',
      kind: 'text',
      content: 'CURVED MARK',
      x: 0.61,
      y: 0.42,
      width: 0.2,
      height: 0.3,
      rotationDegrees: -17,
      requestedWidthInches: 24,
      requestedHeightInches: 9.5,
      surfaceAnchor: TEST_SURFACE_ANCHOR,
      surface: 'driver-side',
      panel: 'driver-front-door',
      term: '12-month',
      durationMonths: 12,
    })
    window.location.hash = originalHash
  })
})
