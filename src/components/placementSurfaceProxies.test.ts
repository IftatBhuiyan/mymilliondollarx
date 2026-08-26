import { describe, expect, it } from 'vitest'

import { PROVISIONAL_PANEL_IDS } from '../domain/placement'
import {
  CLOSED_MODEL_SURFACE_PROXIES,
  CLOSED_MODEL_SURFACE_PROXY_ANCHOR_REVISION,
  CLOSED_MODEL_SURFACE_PROXY_PROVENANCE,
  CLOSED_MODEL_SURFACE_PROXY_REVISION,
  closedModelSurfaceUvIsRenderable,
  projectRawPointToClosedModelPanelUv,
  sampleClosedModelSurface,
  type ClosedModelSurfaceProxy,
} from './placementSurfaceProxies'

const expectedGeometry = {
  hood: [17, 13, 218, 3, 374, 188, 4],
  liftgate: [15, 9, 105, 30, 162, 82, 30],
  'driver-front-fender': [13, 9, 96, 21, 143, 72, 24],
  'driver-front-door': [2, 2, 4, 0, 2, 1, 0],
  'driver-rear-door': [2, 2, 4, 0, 2, 1, 0],
  'driver-rear-quarter': [13, 9, 92, 25, 125, 65, 31],
  'passenger-front-fender': [13, 9, 96, 21, 145, 74, 22],
  'passenger-front-door': [2, 2, 4, 0, 2, 1, 0],
  'passenger-rear-door': [2, 2, 4, 0, 2, 1, 0],
  'passenger-rear-quarter': [13, 9, 92, 25, 125, 65, 31],
} as const

function geometrySummary(proxy: ClosedModelSurfaceProxy) {
  return [
    proxy.columns,
    proxy.rows,
    proxy.validNodeCount,
    proxy.invalidNodeCount,
    proxy.triangleCount,
    proxy.validCellCount,
    proxy.invalidCellCount,
  ] as const
}

describe('closed-model placement surface proxies', () => {
  it('pins the offline raycasts to the exact closed GLB revision', () => {
    expect(CLOSED_MODEL_SURFACE_PROXY_REVISION).toBe(
      'closed-model-x-surface-proxy-v1-09a2c47e',
    )
    expect(CLOSED_MODEL_SURFACE_PROXY_ANCHOR_REVISION).toBe(
      'closed-model-x-placement-anchors-v1',
    )
    expect(CLOSED_MODEL_SURFACE_PROXY_PROVENANCE).toMatchObject({
      anchorRevision: 'closed-model-x-placement-anchors-v1',
      modelPath: '/models/model-x-closed.glb',
      modelByteLength: 6_897_912,
      modelSha256:
        '09a2c47e2f281eb37e19242caa99fa1d861cc66f18fb27231c47d5b8286671f6',
      sourceMaterial: 'Color_M08',
    })
  })

  it('provides renderable indexed geometry for every selectable panel', () => {
    expect(Object.keys(CLOSED_MODEL_SURFACE_PROXIES).sort()).toEqual(
      [...PROVISIONAL_PANEL_IDS].sort(),
    )

    for (const panel of PROVISIONAL_PANEL_IDS) {
      const proxy = CLOSED_MODEL_SURFACE_PROXIES[panel]
      const nodeCount = proxy.columns * proxy.rows
      expect(geometrySummary(proxy), panel).toEqual(expectedGeometry[panel])
      expect(proxy.positions).toHaveLength(nodeCount * 3)
      expect(proxy.normals).toHaveLength(nodeCount * 3)
      expect(proxy.uvs).toHaveLength(nodeCount * 2)
      expect(proxy.validNodes).toHaveLength(nodeCount)
      expect(proxy.indices).toHaveLength(proxy.triangleCount * 3)
      expect(
        [...proxy.indices].every((index) => proxy.validNodes[index] === 1),
        panel,
      ).toBe(true)
    }
  })

  it('samples retained triangles and round-trips their raw points to UVs', () => {
    for (const panel of PROVISIONAL_PANEL_IDS) {
      const sample = sampleClosedModelSurface(panel, 0.5, 0.5)
      expect(sample, panel).not.toBeNull()
      const uv = projectRawPointToClosedModelPanelUv(panel, sample!.position)
      expect(uv[0], panel).toBeCloseTo(0.5, 5)
      expect(uv[1], panel).toBeCloseTo(0.5, 5)
      expect(sample!.normal.every(Number.isFinite), panel).toBe(true)
    }
  })

  it('does not make clipped body gaps hit-testable', () => {
    expect(closedModelSurfaceUvIsRenderable('hood', 0.5, 0)).toBe(false)
    expect(closedModelSurfaceUvIsRenderable('liftgate', 0.5, 0)).toBe(false)
    expect(closedModelSurfaceUvIsRenderable('driver-front-fender', 0, 0)).toBe(
      false,
    )
    expect(
      closedModelSurfaceUvIsRenderable('passenger-front-fender', 1, 0),
    ).toBe(false)
  })
})
