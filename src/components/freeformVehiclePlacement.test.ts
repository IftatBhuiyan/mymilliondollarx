import { describe, expect, it, vi } from 'vitest'
import {
  Group,
  Mesh,
  MeshBasicMaterial,
  Object3D,
  PlaneGeometry,
  Raycaster,
  Texture,
  Vector3,
  type Intersection,
} from 'three'

import {
  CLOSED_MODEL_FREEFORM_ASSET_REVISION,
  classifyVehiclePlacementTarget,
  createFreeformProjectionOverlays,
  createFreeformVehiclePlacementAnchor,
  freeformAnchorMatchesModelAsset,
  freeformArtworkUvToModelPlanePoint,
  freeformPlacementUvToTextureUv,
  projectModelPointToFreeformArtworkUv,
  type FreeformVehiclePlacementAnchor,
} from './freeformVehiclePlacement'

function vehicleHit(materialName = 'Matte__FFFFFFFF_'): {
  root: Group
  mesh: Mesh
  hit: Intersection<Object3D>
} {
  const root = new Group()
  root.position.set(3, -2, 5)
  root.rotation.set(0, Math.PI / 3, 0)
  root.scale.setScalar(1.8)
  const material = new MeshBasicMaterial()
  material.name = materialName
  const mesh = new Mesh(new PlaneGeometry(2, 2), material)
  mesh.name = 'paint-primitive'
  root.add(mesh)
  root.updateWorldMatrix(true, true)
  const origin = new Vector3(0.25, 0.1, 2).applyMatrix4(mesh.matrixWorld)
  const direction = new Vector3(0, 0, -1).transformDirection(mesh.matrixWorld)
  const hit = new Raycaster(origin, direction).intersectObject(mesh)[0] as
    Intersection<Object3D> | undefined
  if (!hit) throw new Error('Expected a synthetic paint-plane hit.')
  return { root, mesh, hit }
}

function anchorFromHit(): FreeformVehiclePlacementAnchor {
  const { root, hit } = vehicleHit()
  const referenceRightWorld = new Vector3(1, 0, 0).transformDirection(
    root.matrixWorld,
  )
  const anchor = createFreeformVehiclePlacementAnchor({
    hit,
    assetRoot: root,
    projectionSize: { width: 2, height: 1, depth: 0.2 },
    referenceRightWorld,
  })
  if (!anchor) throw new Error('Expected the paint hit to create an anchor.')
  return anchor
}

describe('freeform vehicle placement', () => {
  it('accepts only raycast hits on a material classified as body paint', () => {
    const painted = vehicleHit()
    const catchAllExterior = vehicleHit('Color_M08')
    const trim = vehicleHit('Matte__FF070707')
    const window = vehicleHit('lob_steklo__spec')
    const wheel = vehicleHit('Color_A01_1')

    expect(classifyVehiclePlacementTarget(painted.hit, 'closed')).toMatchObject(
      {
        eligible: true,
        materialName: 'Matte__FFFFFFFF_',
      },
    )
    expect(
      classifyVehiclePlacementTarget(catchAllExterior.hit, 'closed'),
    ).toMatchObject({ eligible: true, materialName: 'Color_M08' })
    expect(classifyVehiclePlacementTarget(trim.hit, 'closed')).toEqual({
      eligible: false,
      reason: 'not-painted-exterior',
      materialName: 'Matte__FF070707',
    })
    expect(classifyVehiclePlacementTarget(window.hit, 'closed')).toMatchObject({
      eligible: false,
      reason: 'not-painted-exterior',
    })
    expect(classifyVehiclePlacementTarget(wheel.hit, 'closed')).toMatchObject({
      eligible: false,
      reason: 'not-painted-exterior',
    })
  })

  it('serializes a stable model-local frame from a transformed raycast hit', () => {
    const anchor = anchorFromHit()

    expect(anchor).toMatchObject({
      schemaVersion: 1,
      vehicleView: 'closed',
      modelAssetRevision: CLOSED_MODEL_FREEFORM_ASSET_REVISION,
      normal: [0, 0, 1],
      tangent: [1, 0, 0],
      quaternion: [0, 0, 0, 1],
      projectionSize: { width: 2, height: 1, depth: 0.2 },
      rotationDegrees: 0,
      normalThreshold: 0.2,
      target: {
        objectName: 'paint-primitive',
        materialName: 'Matte__FFFFFFFF_',
      },
    })
    expect(anchor.target.faceIndex).toBeGreaterThanOrEqual(0)
    expect(anchor.target.barycentric).toHaveLength(3)
    expect(
      anchor.target.barycentric.reduce((sum, value) => sum + value, 0),
    ).toBeCloseTo(1, 12)
    expect(anchor.position[0]).toBeCloseTo(0.25, 12)
    expect(anchor.position[1]).toBeCloseTo(0.1, 12)
    expect(anchor.position[2]).toBeCloseTo(0, 12)
    expect(
      freeformAnchorMatchesModelAsset(
        anchor,
        CLOSED_MODEL_FREEFORM_ASSET_REVISION,
      ),
    ).toBe(true)
    expect(JSON.parse(JSON.stringify(anchor))).toEqual(anchor)
  })

  it('rejects open-model anchors until that asset has its own revision', () => {
    const { root, hit } = vehicleHit('BODY1')
    expect(() =>
      createFreeformVehiclePlacementAnchor({
        hit,
        assetRoot: root,
        projectionSize: { width: 1, height: 0.5, depth: 0.2 },
        vehicleView: 'open',
        modelAssetRevision: CLOSED_MODEL_FREEFORM_ASSET_REVISION,
      }),
    ).toThrow(/only for the pinned closed-model asset/)
  })

  it('round-trips projector UVs and applies in-plane rotation', () => {
    const anchor = anchorFromHit()
    const sample = projectModelPointToFreeformArtworkUv(anchor, [0.75, 0.35, 0])
    expect(sample?.u).toBeCloseTo(0.75, 12)
    expect(sample?.v).toBeCloseTo(0.25, 12)
    expect(sample?.depth).toBeCloseTo(0, 12)
    expect(projectModelPointToFreeformArtworkUv(anchor, [2, 0.1, 0])).toBeNull()

    const rotated = { ...anchor, rotationDegrees: 90 }
    const modelPoint = freeformArtworkUvToModelPlanePoint(rotated, 0.8, 0.2)
    const roundTrip = projectModelPointToFreeformArtworkUv(rotated, modelPoint)
    expect(roundTrip?.u).toBeCloseTo(0.8, 8)
    expect(roundTrip?.v).toBeCloseTo(0.2, 8)
  })

  it('keeps projector top-left upright through Three texture coordinates', () => {
    const anchor = anchorFromHit()
    const topLeft = freeformArtworkUvToModelPlanePoint(anchor, 0, 0)
    expect(topLeft.x).toBeCloseTo(-0.75, 12)
    expect(topLeft.y).toBeCloseTo(0.6, 12)
    const projectedTopLeft = projectModelPointToFreeformArtworkUv(
      anchor,
      topLeft,
    )
    expect(projectedTopLeft?.u).toBeCloseTo(0, 12)
    expect(projectedTopLeft?.v).toBeCloseTo(0, 12)
    expect(freeformPlacementUvToTextureUv(0, 0, true)).toEqual([0, 0])
    expect(freeformPlacementUvToTextureUv(0, 0, false)).toEqual([0, 1])
  })

  it('builds a conformal shader overlay once for each painted primitive', () => {
    const { root, mesh } = vehicleHit()
    const trimMaterial = new MeshBasicMaterial()
    trimMaterial.name = 'Matte__FF070707'
    root.add(new Mesh(new PlaneGeometry(1, 1), trimMaterial))
    root.updateWorldMatrix(true, true)
    const texture = new Texture()
    const anchor = anchorFromHit()
    const overlays = createFreeformProjectionOverlays(root, texture, anchor, {
      artworkAspectRatio: 4,
    })

    expect(overlays).toHaveLength(1)
    const overlay = overlays[0]
    expect(overlay.source).toBe(mesh)
    expect(overlay.mesh.geometry).toBe(mesh.geometry)
    expect(overlay.material.fragmentShader).toContain('uModelToProjector')
    expect(overlay.material.fragmentShader).toContain('uFacingThreshold')
    expect(overlay.material.fragmentShader).toContain('containedSize')
    expect(overlay.material.uniforms.uArtworkAspectRatio.value).toBe(4)
    expect(texture.flipY).toBe(true)
    expect(overlay.material.uniforms.uArtworkFlipY.value).toBe(1)
    expect(overlay.material.uniforms.uFacingThreshold.value).toBe(0.2)
    expect(overlay.mesh.raycast).not.toBe(mesh.raycast)

    const sourceGeometryDispose = vi.spyOn(mesh.geometry, 'dispose')
    overlay.attach()
    expect(overlay.mesh.parent).toBe(mesh)
    overlay.updateAnchor({
      ...anchor,
      projectionSize: { width: 1.4, height: 0.6, depth: 0.15 },
    })
    expect(overlay.material.uniforms.uProjectionSize.value.toArray()).toEqual([
      1.4, 0.6,
    ])
    overlay.dispose()
    expect(overlay.mesh.parent).toBeNull()
    expect(sourceGeometryDispose).not.toHaveBeenCalled()
    texture.dispose()
    mesh.geometry.dispose()
    ;(mesh.material as MeshBasicMaterial).dispose()
    trimMaterial.dispose()
  })
})
