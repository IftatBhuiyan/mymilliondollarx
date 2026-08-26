import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  movePlacementFromPanelPoints,
  normalizeRotationDegrees,
  resizePlacementFromPanelPoints,
  rotatePlacementFromPanelPoints,
  type Placement,
} from '../domain/placement'

vi.mock('./VehicleStage', () => ({
  VehicleStage: ({
    orbitEnabled,
    placementLayers = [],
  }: {
    orbitEnabled?: boolean
    placementLayers?: readonly {
      id: string
      panel: string
      freeform?: boolean
      placements: readonly (Placement & { rotationDegrees: number })[]
      selectedId: string | null
      interactive: boolean
      onSelect: (placementId: string | null) => void
      onUpdate: (
        placementId: string,
        update: Record<string, number>,
        recordHistory: boolean,
      ) => void
      onDelete: (placementId: string) => void
    }[]
  }) => (
    <div
      aria-label="Interactive Model X placement preview"
      data-orbit-enabled={orbitEnabled}
      data-placement-layer-count={placementLayers.length}
      data-placement-panel={placementLayers[0]?.panel}
      data-placement-freeform={placementLayers[0]?.freeform}
    >
      {placementLayers.map((layer) => (
        <div
          data-layer-interactive={layer.interactive}
          data-vehicle-placement-layer={layer.panel}
          key={layer.id}
        >
          <div
            aria-label="Driver front door illustrative proposal area"
            data-testid="placement-panel-harness"
          >
            {layer.placements.map((placement) => {
              const selected = placement.id === layer.selectedId
              return (
                <div
                  aria-hidden={!layer.interactive}
                  aria-label={`${placement.content} placement on Driver front door`}
                  aria-pressed={layer.interactive ? selected : undefined}
                  data-testid="placement-layer-mark"
                  key={placement.id}
                  role={layer.interactive ? 'button' : undefined}
                  tabIndex={layer.interactive ? 0 : -1}
                  style={{
                    height: `${placement.height * 100}%`,
                    left: `${(placement.x - placement.width / 2) * 100}%`,
                    top: `${(placement.y - placement.height / 2) * 100}%`,
                    transform: `rotate(${placement.rotationDegrees}deg)`,
                    width: `${placement.width * 100}%`,
                  }}
                  onKeyDown={(event) => {
                    if (!layer.interactive) return
                    if (event.key === 'Delete') layer.onDelete(placement.id)
                    if (event.key === 'ArrowRight') {
                      layer.onUpdate(
                        placement.id,
                        { x: placement.x + 0.01, y: placement.y },
                        true,
                      )
                    }
                    if (event.key === 'ArrowDown') {
                      layer.onUpdate(
                        placement.id,
                        {
                          x: placement.x,
                          y: placement.y + (event.shiftKey ? 0.05 : 0.01),
                        },
                        true,
                      )
                    }
                  }}
                  onPointerDown={(event) => {
                    if (!layer.interactive) return
                    event.currentTarget.dataset.startX = `${event.clientX}`
                    event.currentTarget.dataset.startY = `${event.clientY}`
                    layer.onSelect(placement.id)
                  }}
                  onPointerMove={(event) => {
                    if (!layer.interactive) return
                    const startX = Number(event.currentTarget.dataset.startX)
                    const startY = Number(event.currentTarget.dataset.startY)
                    if (!Number.isFinite(startX) || !Number.isFinite(startY)) {
                      return
                    }
                    layer.onUpdate(
                      placement.id,
                      {
                        x: placement.x + (event.clientX - startX) / 200,
                        y: placement.y + (event.clientY - startY) / 100,
                      },
                      true,
                    )
                  }}
                >
                  <span>{placement.content}</span>
                  {layer.interactive && selected ? (
                    <>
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
                          layer.onUpdate(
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
                      <span
                        aria-label="Test rotate branding"
                        data-testid="placement-rotation-control"
                        role="button"
                        tabIndex={0}
                        onPointerDown={(event) => {
                          event.preventDefault()
                          event.stopPropagation()
                          const mark = event.currentTarget.parentElement
                          const rect = mark?.getBoundingClientRect()
                          if (!rect) return
                          const centerX = rect.left + rect.width / 2
                          const centerY = rect.top + rect.height / 2
                          event.currentTarget.dataset.startAngle = `${Math.atan2(event.clientY - centerY, event.clientX - centerX)}`
                        }}
                        onPointerMove={(event) => {
                          event.preventDefault()
                          event.stopPropagation()
                          const startAngle = Number(
                            event.currentTarget.dataset.startAngle,
                          )
                          const mark = event.currentTarget.parentElement
                          const rect = mark?.getBoundingClientRect()
                          if (!Number.isFinite(startAngle) || !rect) return
                          const centerX = rect.left + rect.width / 2
                          const centerY = rect.top + rect.height / 2
                          const angle = Math.atan2(
                            event.clientY - centerY,
                            event.clientX - centerX,
                          )
                          layer.onUpdate(
                            placement.id,
                            {
                              rotationDegrees:
                                placement.rotationDegrees +
                                ((angle - startAngle) * 180) / Math.PI,
                            },
                            true,
                          )
                        }}
                      />
                    </>
                  ) : null}
                </div>
              )
            })}
          </div>
        </div>
      ))}
    </div>
  ),
}))

import { PlacementPreview } from './PlacementPreview'

const placement: Placement = {
  id: 'placement-1',
  kind: 'text',
  content: 'NORTHSTAR',
  x: 0.5,
  y: 0.5,
  width: 0.25,
  height: 0.25,
  rotationDegrees: 0,
  surface: 'driver-side',
  panel: 'driver-front-door',
  term: '12-month',
  durationMonths: 12,
}

function mockRect(
  element: Element,
  {
    left = 0,
    top = 0,
    width,
    height,
  }: DOMRectInit & { left?: number; top?: number },
) {
  const rect = {
    bottom: top + (height ?? 0),
    height: height ?? 0,
    left,
    right: left + (width ?? 0),
    top,
    width: width ?? 0,
    x: left,
    y: top,
    toJSON: () => ({}),
  } satisfies DOMRect
  vi.spyOn(element, 'getBoundingClientRect').mockReturnValue(rect)
}

function enablePointerCapture(element: Element) {
  Object.defineProperties(element, {
    hasPointerCapture: {
      configurable: true,
      value: vi.fn(() => true),
    },
    releasePointerCapture: {
      configurable: true,
      value: vi.fn(),
    },
    setPointerCapture: {
      configurable: true,
      value: vi.fn(),
    },
  })
}

function renderPreview(selectedId: string | null = placement.id) {
  const onSelect = vi.fn()
  const onUpdate = vi.fn()
  const onDelete = vi.fn()

  const view = render(
    <PlacementPreview
      placements={[placement]}
      selectedId={selectedId}
      onSelect={onSelect}
      onUpdate={onUpdate}
      onDelete={onDelete}
    />,
  )

  return { ...view, onDelete, onSelect, onUpdate }
}

describe('placement pointer transform math', () => {
  it('moves from panel-local pointer points', () => {
    const update = movePlacementFromPanelPoints(
      placement,
      { x: 0.5, y: 0.5 },
      { x: 0.6, y: 0.6 },
    )

    expect(update.x).toBeCloseTo(0.6)
    expect(update.y).toBeCloseTo(0.6)
  })

  it('resizes from a corner drag in panel-local space', () => {
    const update = resizePlacementFromPanelPoints(
      placement,
      { x: 0.5, y: 0.5 },
      { x: 0.6, y: 0.6 },
    )

    expect(update.width).toBeCloseTo(0.45)
    expect(update.height).toBeCloseTo(0.45)
  })

  it('rotates clockwise from the right edge to the lower edge', () => {
    expect(
      rotatePlacementFromPanelPoints(
        placement,
        { x: 0.75, y: 0.5 },
        { x: 0.5, y: 0.75 },
      ),
    ).toEqual({ rotationDegrees: 90, x: 0.5, y: 0.5 })
  })

  it('normalizes canonical rotation degrees to the -180 through 180 range', () => {
    expect(normalizeRotationDegrees(181)).toBe(-179)
    expect(normalizeRotationDegrees(-181)).toBe(179)
  })
})

describe('PlacementPreview interaction tools', () => {
  afterEach(() => {
    cleanup()
    vi.clearAllMocks()
  })

  it('starts in Move car mode without exposing competing branding gestures', () => {
    const { container, onSelect, onUpdate } = renderPreview(null)

    expect(screen.getByRole('button', { name: 'Move car' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    expect(
      screen.getByRole('button', { name: 'Move branding' }),
    ).toHaveAttribute('aria-pressed', 'false')
    expect(
      screen.getByLabelText('Interactive Model X placement preview'),
    ).toHaveAttribute('data-orbit-enabled', 'true')
    expect(
      screen.getByLabelText('Interactive Model X placement preview'),
    ).toHaveAttribute('data-placement-layer-count', '1')
    expect(
      screen.getByLabelText('Interactive Model X placement preview'),
    ).toHaveAttribute('data-placement-freeform', 'true')
    expect(
      container.querySelector('[data-vehicle-placement-layer]'),
    ).toHaveAttribute('data-layer-interactive', 'false')
    expect(
      container.querySelector(
        '.placement-preview__stage > .placement-preview__panel-frame',
      ),
    ).toBeNull()
    expect(
      screen.queryByRole('button', {
        name: 'NORTHSTAR placement on Driver front door',
      }),
    ).toBeNull()

    const inactiveMark = screen.getByTestId('placement-layer-mark')
    expect(inactiveMark).not.toBeNull()
    fireEvent.pointerDown(inactiveMark as Element, {
      clientX: 20,
      clientY: 20,
      pointerId: 1,
    })
    fireEvent.pointerMove(inactiveMark as Element, {
      clientX: 80,
      clientY: 60,
      pointerId: 1,
    })

    expect(onSelect).not.toHaveBeenCalled()
    expect(onUpdate).not.toHaveBeenCalled()
  })

  it('reflects the parent-controlled Move branding transition for a new unanchored draft', async () => {
    const onDelete = vi.fn()
    const onSelect = vi.fn()
    const onUpdate = vi.fn()
    const { rerender } = render(
      <PlacementPreview
        placements={[]}
        selectedId={null}
        onDelete={onDelete}
        onSelect={onSelect}
        onUpdate={onUpdate}
        activeTool="car"
      />,
    )

    expect(screen.getByRole('button', { name: 'Move car' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )

    rerender(
      <PlacementPreview
        placements={[placement]}
        selectedId={placement.id}
        onDelete={onDelete}
        onSelect={onSelect}
        onUpdate={onUpdate}
        activeTool="branding"
      />,
    )

    await waitFor(() =>
      expect(
        screen.getByRole('button', { name: 'Move branding' }),
      ).toHaveAttribute('aria-pressed', 'true'),
    )
    expect(
      screen.getByLabelText('Interactive Model X placement preview'),
    ).toHaveAttribute('data-orbit-enabled', 'false')
  })

  it('switches by keyboard to Move branding and suspends orbit controls', async () => {
    const user = userEvent.setup()
    renderPreview()
    const moveCar = screen.getByRole('button', { name: 'Move car' })
    const moveBranding = screen.getByRole('button', {
      name: 'Move branding',
    })

    moveBranding.focus()
    await user.keyboard('{Enter}')

    expect(moveBranding).toHaveFocus()
    expect(moveBranding).toHaveAttribute('aria-pressed', 'true')
    expect(moveCar).toHaveAttribute('aria-pressed', 'false')
    expect(
      screen.getByLabelText('Interactive Model X placement preview'),
    ).toHaveAttribute('data-orbit-enabled', 'false')
    expect(
      document.querySelector('[data-vehicle-placement-layer]'),
    ).toHaveAttribute('data-layer-interactive', 'true')
    expect(
      screen.getByRole('button', {
        name: 'NORTHSTAR placement on Driver front door',
      }),
    ).toHaveAttribute('tabindex', '0')
  })

  it('supports keyboard nudge and delete only while editing branding', async () => {
    const user = userEvent.setup()
    const { onDelete, onUpdate } = renderPreview()

    await user.click(screen.getByRole('button', { name: 'Move branding' }))
    const mark = screen.getByRole('button', {
      name: 'NORTHSTAR placement on Driver front door',
    })
    mark.focus()

    await user.keyboard('{ArrowRight}')
    expect(onUpdate).toHaveBeenLastCalledWith(
      placement.id,
      { x: 0.51, y: 0.5 },
      true,
    )

    await user.keyboard('{Shift>}{ArrowDown}{/Shift}')
    expect(onUpdate).toHaveBeenLastCalledWith(
      placement.id,
      { x: 0.5, y: 0.55 },
      true,
    )

    await user.keyboard('{Delete}')
    expect(onDelete).toHaveBeenCalledWith(placement.id)
  })

  it('moves a mark with pointer drag without re-enabling the camera', async () => {
    const user = userEvent.setup()
    const { onSelect, onUpdate } = renderPreview()

    await user.click(screen.getByRole('button', { name: 'Move branding' }))
    const frame = screen.getByLabelText(
      'Driver front door illustrative proposal area',
    )
    const mark = screen.getByRole('button', {
      name: 'NORTHSTAR placement on Driver front door',
    })
    mockRect(frame, { width: 200, height: 100 })
    enablePointerCapture(mark)

    fireEvent.pointerDown(mark, {
      clientX: 100,
      clientY: 50,
      pointerId: 1,
    })
    fireEvent.pointerMove(mark, {
      clientX: 120,
      clientY: 60,
      pointerId: 1,
    })
    fireEvent.pointerUp(mark, { pointerId: 1 })

    expect(
      screen.getByLabelText('Interactive Model X placement preview'),
    ).toHaveAttribute('data-orbit-enabled', 'false')
    expect(onSelect).toHaveBeenCalledWith(placement.id)
    expect(onUpdate).toHaveBeenCalledTimes(1)
    expect(onUpdate).toHaveBeenLastCalledWith(
      placement.id,
      { x: 0.6, y: 0.6 },
      true,
    )
  })

  it('routes a corner-resize gesture through the interactive layer only', async () => {
    const user = userEvent.setup()
    const { onUpdate } = renderPreview()

    await user.click(screen.getByRole('button', { name: 'Move branding' }))
    const frame = screen.getByLabelText(
      'Driver front door illustrative proposal area',
    )
    const resizeHandle = screen.getByTestId('placement-resize-control')
    mockRect(frame, { width: 200, height: 100 })
    enablePointerCapture(resizeHandle)

    fireEvent.pointerDown(resizeHandle, {
      clientX: 100,
      clientY: 50,
      pointerId: 2,
    })
    fireEvent.pointerMove(resizeHandle, {
      clientX: 120,
      clientY: 60,
      pointerId: 2,
    })
    fireEvent.pointerUp(resizeHandle, { pointerId: 2 })

    expect(onUpdate).toHaveBeenCalledTimes(1)
    expect(onUpdate).toHaveBeenLastCalledWith(
      placement.id,
      { height: 0.45, width: 0.45 },
      true,
    )
  })

  it('routes a rotation gesture through the interactive layer only', async () => {
    const user = userEvent.setup()
    const { onUpdate } = renderPreview()

    await user.click(screen.getByRole('button', { name: 'Move branding' }))
    const mark = screen.getByRole('button', {
      name: 'NORTHSTAR placement on Driver front door',
    })
    const rotationHandle = screen.getByTestId('placement-rotation-control')
    mockRect(mark, { left: 100, top: 100, width: 80, height: 40 })
    enablePointerCapture(rotationHandle)

    fireEvent.pointerDown(rotationHandle, {
      clientX: 180,
      clientY: 120,
      pointerId: 3,
    })
    fireEvent.pointerMove(rotationHandle, {
      clientX: 140,
      clientY: 160,
      pointerId: 3,
    })
    fireEvent.pointerUp(rotationHandle, { pointerId: 3 })

    expect(onUpdate).toHaveBeenCalledTimes(1)
    expect(onUpdate).toHaveBeenLastCalledWith(
      placement.id,
      { rotationDegrees: 90 },
      true,
    )
    expect(screen.getByTestId('placement-layer-mark')).toHaveStyle({
      transform: 'rotate(0deg)',
    })
  })

  it('keeps mark geometry in normalized panel-local percentages', async () => {
    const user = userEvent.setup()
    renderPreview()

    await user.click(screen.getByRole('button', { name: 'Move branding' }))
    const mark = screen.getByTestId('placement-layer-mark')

    expect(mark).toHaveStyle({
      height: '25%',
      left: '37.5%',
      top: '37.5%',
      transform: 'rotate(0deg)',
      width: '25%',
    })
  })

  it('describes the interactive camera and separate branding gesture', () => {
    renderPreview()

    expect(screen.queryByRole('combobox')).toBeNull()
    expect(screen.queryByText(/fixed 3D view/i)).toBeNull()
    expect(screen.getByText(/drag(?:-| )to(?:-| )orbit/i)).toBeInTheDocument()
    expect(screen.getByText(/scroll to zoom/i)).toBeInTheDocument()
    expect(screen.getByText(/choose Move branding/i)).toBeInTheDocument()
    expect(screen.getByText(/square corner resizes/i)).toBeInTheDocument()
    expect(screen.getByText(/round top handle rotates/i)).toBeInTheDocument()
    expect(screen.getByText(/eligible painted bodywork/i)).toBeInTheDocument()
    expect(
      screen.getByText(
        /Glass, lamps, wheels, brakes, and camera\/sensor areas/i,
      ),
    ).toBeInTheDocument()
  })
})
