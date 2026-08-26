import { useState } from 'react'
import type { Placement, PlacementUpdate } from '../domain/placement'
import { VehicleStage, type VehiclePlacementLayer } from './VehicleStage'

type PlacementPreviewProps = {
  placements: readonly Placement[]
  selectedId: string | null
  onSelect: (placementId: string | null) => void
  onUpdate: (
    placementId: string,
    update: PlacementUpdate,
    recordHistory: boolean,
  ) => void
  onDelete: (placementId: string) => void
  onSurfaceStatus?: (message: string, kind: 'error' | 'status') => void
  activeTool?: 'car' | 'branding'
  onActiveToolChange?: (tool: 'car' | 'branding') => void
}

export function PlacementPreview({
  placements,
  selectedId,
  onSelect,
  onUpdate,
  onDelete,
  onSurfaceStatus,
  activeTool: controlledActiveTool,
  onActiveToolChange,
}: PlacementPreviewProps) {
  const [uncontrolledActiveTool, setUncontrolledActiveTool] = useState<
    'car' | 'branding'
  >('car')
  const activeTool = controlledActiveTool ?? uncontrolledActiveTool

  function setActiveTool(tool: 'car' | 'branding') {
    setUncontrolledActiveTool(tool)
    onActiveToolChange?.(tool)
  }

  const brandingMode = activeTool === 'branding'
  const placementLayer: VehiclePlacementLayer = {
    id: 'studio-free-surface',
    panel: 'driver-front-door',
    freeform: true,
    interactive: brandingMode,
    placements,
    selectedId,
    onSelect,
    onUpdate,
    onDelete,
    onSurfaceStatus,
  }

  return (
    <section className="placement-preview" aria-labelledby="preview-title">
      <div className="placement-preview__heading">
        <div>
          <p className="placement-studio__utility">Local concept preview</p>
          <h2 id="preview-title">Position the branding</h2>
        </div>
        <div
          className="placement-preview__tools"
          role="group"
          aria-label="Preview tool"
        >
          <button
            type="button"
            aria-pressed={activeTool === 'car'}
            onClick={() => setActiveTool('car')}
          >
            Move car
          </button>
          <button
            type="button"
            aria-pressed={brandingMode}
            onClick={() => setActiveTool('branding')}
          >
            Move branding
          </button>
        </div>
      </div>

      <div className="placement-preview__stage">
        <VehicleStage
          reducedMotion
          vehicleView="closed"
          presentation="placement"
          previewSurface="driver-side"
          orbitEnabled={activeTool === 'car'}
          placementLayers={[placementLayer]}
        />
      </div>

      <p className="placement-preview__disclosure">
        Use Move car to drag-to-orbit. Scroll to zoom in either mode, and the
        camera keeps its framing when you switch tools. Choose Move branding to
        point at eligible painted bodywork, then drag, resize, or rotate the
        surface-conforming mark. The square corner resizes; the round top handle
        rotates. Glass, lamps, wheels, brakes, and camera/sensor areas are not
        placement targets. Final fit, seams, clearances, and print dimensions
        require physical measurement.
      </p>
    </section>
  )
}
