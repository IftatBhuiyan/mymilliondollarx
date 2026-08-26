import {
  BufferGeometry,
  FrontSide,
  Material,
  Matrix3,
  Matrix4,
  Mesh,
  Object3D,
  Quaternion,
  ShaderMaterial,
  Texture,
  Triangle,
  Vector2,
  Vector3,
  type Intersection,
  type IUniform,
} from 'three'

import {
  vehicleMaterialRole,
  type VehicleView,
} from '../domain/vehicleMaterials'
import {
  FREEFORM_SURFACE_ANCHOR_REVISION,
  type PlacementSurfaceAnchor,
} from '../domain/placement'

export type FreeformVector3 = readonly [number, number, number]
export type FreeformQuaternion = readonly [number, number, number, number]

export const CLOSED_MODEL_FREEFORM_ASSET_REVISION =
  FREEFORM_SURFACE_ANCHOR_REVISION

export const FREEFORM_VEHICLE_PLACEMENT_SCHEMA_VERSION = 1 as const

export const FREEFORM_PROJECTION_DEPTH_AHEAD = 0.006 as const

/** Asset-scoped visible exterior materials in the pinned closed GLB. */
export const CLOSED_MODEL_FREEFORM_EXTERIOR_MATERIALS = [
  'Color_M00',
  'Color_M08',
  'Matte__FFFFFFFF',
  'Matte__FFFFFFFF_',
] as const

const closedModelExteriorMaterials = new Set<string>(
  CLOSED_MODEL_FREEFORM_EXTERIOR_MATERIALS,
)

export interface FreeformVehicleProjectionSize {
  /** Width in the vehicle GLB's raw model units (approximately meters). */
  readonly width: number
  /** Height in the vehicle GLB's raw model units (approximately meters). */
  readonly height: number
  /** Half-space capture depth around the picked surface, in model units. */
  readonly depth: number
}

/**
 * Domain-owned JSON-safe frame shared verbatim by Studio and campaign. The
 * quaternion maps projector-local +X/+Y/+Z to tangent/up/normal in raw-asset
 * local space. Artwork rotation remains on the surrounding Placement record.
 */
export type FreeformVehiclePlacementAnchor = PlacementSurfaceAnchor

export type VehiclePlacementTargetClassification =
  | {
      readonly eligible: true
      readonly mesh: Mesh
      readonly material: Material
      readonly materialName: string
    }
  | {
      readonly eligible: false
      readonly reason:
        | 'not-a-mesh'
        | 'missing-face-normal'
        | 'missing-face-index'
        | 'missing-material'
        | 'not-painted-exterior'
      readonly materialName?: string
    }

export interface FreeformAnchorFromHitOptions {
  readonly hit: Intersection<Object3D>
  /** Raw GLTF asset root whose local space is persisted in the anchor. */
  readonly assetRoot: Object3D
  readonly projectionSize: FreeformVehicleProjectionSize
  readonly rotationDegrees?: number
  readonly normalThreshold?: number
  readonly vehicleView?: VehicleView
  readonly modelAssetRevision?: typeof FREEFORM_SURFACE_ANCHOR_REVISION
  /** Camera-right in world space keeps newly placed artwork upright on screen. */
  readonly referenceRightWorld?: Vector3
}

export interface FreeformProjectedUv {
  readonly u: number
  readonly v: number
  readonly depth: number
}

export interface FreeformProjectionMaterialOptions {
  readonly opacity?: number
  readonly alphaCutoff?: number
  readonly surfaceOffset?: number
  /** Width / height; defaults to readable dimensions on Texture.image, then 1. */
  readonly artworkAspectRatio?: number
}

type FreeformProjectionUniforms = {
  uArtwork: IUniform<Texture>
  uMeshToModel: IUniform<Matrix4>
  uModelToMesh: IUniform<Matrix4>
  uMeshNormalToModel: IUniform<Matrix3>
  uModelToProjector: IUniform<Matrix4>
  uProjectorNormal: IUniform<Vector3>
  uProjectionSize: IUniform<Vector2>
  uProjectionDepth: IUniform<number>
  uProjectionDepthAhead: IUniform<number>
  uRotationCosSin: IUniform<Vector2>
  uArtworkAspectRatio: IUniform<number>
  uArtworkFlipY: IUniform<number>
  uOpacity: IUniform<number>
  uAlphaCutoff: IUniform<number>
  uFacingThreshold: IUniform<number>
  uSurfaceOffset: IUniform<number>
}

export type FreeformProjectionShaderMaterial = ShaderMaterial & {
  uniforms: FreeformProjectionUniforms
}

export interface FreeformProjectionOverlay {
  readonly source: Mesh
  readonly mesh: Mesh<BufferGeometry, FreeformProjectionShaderMaterial>
  readonly material: FreeformProjectionShaderMaterial
  /** Adds the overlay beside its source mesh. */
  readonly attach: () => void
  /** Synchronizes static hierarchy transforms; no geometry is regenerated. */
  readonly sync: () => void
  readonly updateAnchor: (anchor: FreeformVehiclePlacementAnchor) => void
  /** Removes/disposes its material, never the shared geometry or artwork. */
  readonly dispose: () => void
}

/**
 * Classifies the closest visible raycast hit only. Callers must not skip a
 * rejected glass, lamp, wheel, or trim hit to place on a deeper body shell.
 */
export function classifyVehiclePlacementTarget(
  hit: Intersection<Object3D>,
  vehicleView: VehicleView = 'closed',
): VehiclePlacementTargetClassification {
  if (!(hit.object instanceof Mesh)) {
    return { eligible: false, reason: 'not-a-mesh' }
  }
  if (!hit.normal && !hit.face?.normal) {
    return { eligible: false, reason: 'missing-face-normal' }
  }
  if (!Number.isInteger(hit.faceIndex) || (hit.faceIndex ?? -1) < 0) {
    return { eligible: false, reason: 'missing-face-index' }
  }

  const material = materialForIntersection(hit.object, hit)
  if (!material) return { eligible: false, reason: 'missing-material' }
  if (!isEligibleExteriorMaterial(material, vehicleView)) {
    return {
      eligible: false,
      reason: 'not-painted-exterior',
      materialName: material.name,
    }
  }
  return {
    eligible: true,
    mesh: hit.object,
    material,
    materialName: material.name,
  }
}

export function isEligiblePaintedExteriorMesh(
  object: Object3D,
  vehicleView: VehicleView = 'closed',
): object is Mesh {
  if (!(object instanceof Mesh)) return false
  // The pinned GLTFLoader output is 59 single-material primitive meshes. A
  // multi-material mesh needs group extraction before it can safely use one
  // projection material, so it is intentionally rejected here.
  if (Array.isArray(object.material)) return false
  return isEligibleExteriorMaterial(object.material, vehicleView)
}

export function eligiblePaintedExteriorMeshes(
  modelRoot: Object3D,
  vehicleView: VehicleView = 'closed',
): readonly Mesh[] {
  const meshes: Mesh[] = []
  modelRoot.traverse((object) => {
    if (isEligiblePaintedExteriorMesh(object, vehicleView)) meshes.push(object)
  })
  return meshes
}

export function createFreeformVehiclePlacementAnchor(
  options: FreeformAnchorFromHitOptions,
): FreeformVehiclePlacementAnchor | null {
  const vehicleView = options.vehicleView ?? 'closed'
  if (vehicleView !== 'closed') {
    throw new Error(
      'Freeform placement anchors are currently calibrated only for the pinned closed-model asset.',
    )
  }
  const classification = classifyVehiclePlacementTarget(
    options.hit,
    vehicleView,
  )
  if (!classification.eligible) return null
  assertProjectionSize(options.projectionSize)

  options.assetRoot.updateWorldMatrix(true, true)
  classification.mesh.updateWorldMatrix(true, false)
  const worldToModel = options.assetRoot.matrixWorld.clone().invert()
  const objectToModel = worldToModel
    .clone()
    .multiply(classification.mesh.matrixWorld)
  const position = options.hit.point.clone().applyMatrix4(worldToModel)
  const localHitNormal = (
    options.hit.normal ?? options.hit.face!.normal
  ).clone()
  const normal = localHitNormal
    .applyMatrix3(new Matrix3().getNormalMatrix(objectToModel))
    .normalize()

  const referenceRight = options.referenceRightWorld
    ? options.referenceRightWorld.clone().transformDirection(worldToModel)
    : undefined
  const tangent = stableSurfaceTangent(normal, referenceRight)
  const up = new Vector3().crossVectors(normal, tangent).normalize()
  const frame = new Matrix4().makeBasis(tangent, up, normal)
  const quaternion = new Quaternion().setFromRotationMatrix(frame).normalize()
  const barycentric = barycentricForIntersection(
    classification.mesh,
    options.hit,
  )
  if (!barycentric) return null
  const normalThreshold = clamp(options.normalThreshold ?? 0.2, -1, 1)

  return {
    schemaVersion: FREEFORM_VEHICLE_PLACEMENT_SCHEMA_VERSION,
    vehicleView,
    modelAssetRevision:
      options.modelAssetRevision ?? CLOSED_MODEL_FREEFORM_ASSET_REVISION,
    position: vectorTuple(position),
    normal: vectorTuple(normal),
    tangent: vectorTuple(tangent),
    quaternion: quaternionTuple(quaternion),
    projectionSize: { ...options.projectionSize },
    rotationDegrees: normalizeDegrees(options.rotationDegrees ?? 0),
    normalThreshold,
    target: {
      objectName: classification.mesh.name,
      materialName: classification.materialName,
      faceIndex: options.hit.faceIndex!,
      barycentric,
    },
  }
}

export function freeformAnchorMatchesModelAsset(
  anchor: FreeformVehiclePlacementAnchor,
  modelAssetRevision: string,
): boolean {
  return anchor.modelAssetRevision === modelAssetRevision
}

export function assertFreeformVehiclePlacementAnchor(
  anchor: FreeformVehiclePlacementAnchor,
): asserts anchor is FreeformVehiclePlacementAnchor {
  const normal = new Vector3().fromArray(anchor.normal)
  const tangent = new Vector3().fromArray(anchor.tangent)
  const quaternion = new Quaternion().fromArray(anchor.quaternion)
  const barycentricSum = anchor.target.barycentric.reduce(
    (sum, value) => sum + value,
    0,
  )
  const transformedX = new Vector3(1, 0, 0).applyQuaternion(quaternion)
  const transformedZ = new Vector3(0, 0, 1).applyQuaternion(quaternion)
  if (
    anchor.schemaVersion !== FREEFORM_VEHICLE_PLACEMENT_SCHEMA_VERSION ||
    anchor.vehicleView !== 'closed' ||
    anchor.modelAssetRevision !== FREEFORM_SURFACE_ANCHOR_REVISION ||
    !finiteTuple(anchor.position) ||
    !finiteTuple(anchor.normal) ||
    !finiteTuple(anchor.tangent) ||
    !finiteTuple(anchor.quaternion) ||
    Math.abs(normal.length() - 1) > 0.001 ||
    Math.abs(tangent.length() - 1) > 0.001 ||
    Math.abs(normal.dot(tangent)) > 0.001 ||
    Math.abs(quaternion.length() - 1) > 0.001 ||
    transformedX.distanceTo(tangent) > 0.002 ||
    transformedZ.distanceTo(normal) > 0.002 ||
    !Number.isFinite(anchor.rotationDegrees) ||
    !Number.isFinite(anchor.normalThreshold) ||
    anchor.normalThreshold < -1 ||
    anchor.normalThreshold > 1 ||
    !Number.isInteger(anchor.target.faceIndex) ||
    anchor.target.faceIndex < 0 ||
    !finiteTuple(anchor.target.barycentric) ||
    anchor.target.barycentric.some((value) => value < -0.0001) ||
    Math.abs(barycentricSum - 1) > 0.001
  ) {
    throw new TypeError('Invalid freeform vehicle placement anchor.')
  }
  assertProjectionSize(anchor.projectionSize)
}

export function freeformAnchorToModelMatrix(
  anchor: FreeformVehiclePlacementAnchor,
  target = new Matrix4(),
): Matrix4 {
  return target.compose(
    new Vector3().fromArray(anchor.position),
    new Quaternion().fromArray(anchor.quaternion).normalize(),
    new Vector3(1, 1, 1),
  )
}

export function freeformModelToProjectorMatrix(
  anchor: FreeformVehiclePlacementAnchor,
  target = new Matrix4(),
): Matrix4 {
  return freeformAnchorToModelMatrix(anchor, target).invert()
}

/**
 * CPU mirror of the projection shader. Useful for handles, tests, and deciding
 * whether a raycast point lies inside the current projected artwork.
 */
export function projectModelPointToFreeformArtworkUv(
  anchor: FreeformVehiclePlacementAnchor,
  point: FreeformVector3 | Vector3,
): FreeformProjectedUv | null {
  const modelPoint =
    point instanceof Vector3 ? point.clone() : new Vector3().fromArray(point)
  const projectorPoint = modelPoint.applyMatrix4(
    freeformModelToProjectorMatrix(anchor),
  )
  const rotation = (anchor.rotationDegrees * Math.PI) / 180
  const cosine = Math.cos(rotation)
  const sine = Math.sin(rotation)
  const rotatedX = cosine * projectorPoint.x - sine * projectorPoint.y
  const rotatedY = sine * projectorPoint.x + cosine * projectorPoint.y
  const u = 0.5 + rotatedX / anchor.projectionSize.width
  const v = 0.5 - rotatedY / anchor.projectionSize.height
  const depth = projectorPoint.z
  if (
    u < 0 ||
    u > 1 ||
    v < 0 ||
    v > 1 ||
    depth < -anchor.projectionSize.depth ||
    depth > FREEFORM_PROJECTION_DEPTH_AHEAD
  ) {
    return null
  }
  return { u, v, depth }
}

/**
 * Returns a model-local point on the anchor's tangent plane. This is intended
 * for move/resize/rotate handles; the visible artwork still conforms through
 * the exterior-geometry projection shader.
 */
export function freeformArtworkUvToModelPlanePoint(
  anchor: FreeformVehiclePlacementAnchor,
  u: number,
  v: number,
  target = new Vector3(),
): Vector3 {
  const x = (u - 0.5) * anchor.projectionSize.width
  const y = (0.5 - v) * anchor.projectionSize.height
  const rotation = (anchor.rotationDegrees * Math.PI) / 180
  const cosine = Math.cos(rotation)
  const sine = Math.sin(rotation)
  target
    .set(cosine * x + sine * y, -sine * x + cosine * y, 0)
    .applyMatrix4(freeformAnchorToModelMatrix(anchor))
  return target
}

/**
 * Placement UVs are DOM-style (top-left is 0,0). Three's default image and
 * Canvas textures upload with `flipY = true`, which makes their top row line
 * up with placement V=0. Textures that opt out of that upload flip need the V
 * coordinate inverted here to preserve the same visible orientation.
 */
export function freeformPlacementUvToTextureUv(
  u: number,
  v: number,
  textureFlipY: boolean,
): readonly [number, number] {
  return [u, textureFlipY ? v : 1 - v]
}

export function createFreeformProjectionMaterial(
  artwork: Texture,
  anchor: FreeformVehiclePlacementAnchor,
  options: FreeformProjectionMaterialOptions = {},
): FreeformProjectionShaderMaterial {
  assertFreeformVehiclePlacementAnchor(anchor)
  const material = new ShaderMaterial({
    name: 'FreeformVehicleProjection',
    uniforms: {
      uArtwork: { value: artwork },
      uMeshToModel: { value: new Matrix4() },
      uModelToMesh: { value: new Matrix4() },
      uMeshNormalToModel: { value: new Matrix3() },
      uModelToProjector: {
        value: freeformModelToProjectorMatrix(anchor),
      },
      uProjectorNormal: {
        value: new Vector3().fromArray(anchor.normal).normalize(),
      },
      uProjectionSize: {
        value: new Vector2(
          anchor.projectionSize.width,
          anchor.projectionSize.height,
        ),
      },
      uProjectionDepth: { value: anchor.projectionSize.depth },
      uProjectionDepthAhead: { value: FREEFORM_PROJECTION_DEPTH_AHEAD },
      uRotationCosSin: { value: rotationCosSin(anchor.rotationDegrees) },
      uArtworkAspectRatio: {
        value: validAspectRatio(
          options.artworkAspectRatio ?? textureAspectRatio(artwork) ?? 1,
        ),
      },
      uArtworkFlipY: { value: artwork.flipY ? 1 : 0 },
      uOpacity: { value: clamp(options.opacity ?? 1, 0, 1) },
      uAlphaCutoff: { value: clamp(options.alphaCutoff ?? 0.01, 0, 1) },
      uFacingThreshold: {
        value: anchor.normalThreshold,
      },
      uSurfaceOffset: { value: Math.max(options.surfaceOffset ?? 0.0015, 0) },
    } satisfies FreeformProjectionUniforms,
    vertexShader: freeformProjectionVertexShader,
    fragmentShader: freeformProjectionFragmentShader,
    transparent: true,
    depthTest: true,
    depthWrite: false,
    side: FrontSide,
    toneMapped: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  }) as FreeformProjectionShaderMaterial
  return material
}

export function updateFreeformProjectionAnchor(
  material: FreeformProjectionShaderMaterial,
  anchor: FreeformVehiclePlacementAnchor,
) {
  assertFreeformVehiclePlacementAnchor(anchor)
  material.uniforms.uModelToProjector.value.copy(
    freeformModelToProjectorMatrix(anchor),
  )
  material.uniforms.uProjectorNormal.value.fromArray(anchor.normal).normalize()
  material.uniforms.uProjectionSize.value.set(
    anchor.projectionSize.width,
    anchor.projectionSize.height,
  )
  material.uniforms.uProjectionDepth.value = anchor.projectionSize.depth
  material.uniforms.uRotationCosSin.value.copy(
    rotationCosSin(anchor.rotationDegrees),
  )
  material.uniforms.uFacingThreshold.value = anchor.normalThreshold
}

export function syncFreeformProjectionMeshTransform(
  material: FreeformProjectionShaderMaterial,
  source: Mesh,
  assetRoot: Object3D,
) {
  assetRoot.updateWorldMatrix(true, false)
  source.updateWorldMatrix(true, false)
  const meshToModel = assetRoot.matrixWorld
    .clone()
    .invert()
    .multiply(source.matrixWorld)
  material.uniforms.uMeshToModel.value.copy(meshToModel)
  material.uniforms.uModelToMesh.value.copy(meshToModel).invert()
  material.uniforms.uMeshNormalToModel.value.getNormalMatrix(meshToModel)
}

export function createFreeformProjectionOverlay(
  source: Mesh,
  assetRoot: Object3D,
  artwork: Texture,
  anchor: FreeformVehiclePlacementAnchor,
  options: FreeformProjectionMaterialOptions = {},
): FreeformProjectionOverlay {
  const sourceName = source.name || '(unnamed)'
  if (!isEligiblePaintedExteriorMesh(source, anchor.vehicleView)) {
    throw new Error(
      `Freeform projection source ${sourceName} is not an eligible painted exterior mesh.`,
    )
  }

  const material = createFreeformProjectionMaterial(artwork, anchor, options)
  // Geometry is immutable here and shared with the source. Each placement gets
  // its own cheap material/uniform set, not another copy of the body buffers.
  const overlay = new Mesh(source.geometry, material)
  overlay.name = `${source.name || 'vehicle-paint'}__freeform-projection`
  overlay.renderOrder = Math.max(source.renderOrder + 1, 4)
  overlay.frustumCulled = source.frustumCulled
  overlay.raycast = () => undefined

  const sync = () => {
    syncFreeformProjectionMeshTransform(material, source, assetRoot)
  }
  overlay.onBeforeRender = sync
  sync()

  return {
    source,
    mesh: overlay,
    material,
    attach: () => {
      if (overlay.parent !== source) source.add(overlay)
      sync()
    },
    sync,
    updateAnchor: (nextAnchor) => {
      updateFreeformProjectionAnchor(material, nextAnchor)
    },
    dispose: () => {
      overlay.removeFromParent()
      material.dispose()
    },
  }
}

export function createFreeformProjectionOverlays(
  assetRoot: Object3D,
  artwork: Texture,
  anchor: FreeformVehiclePlacementAnchor,
  options: FreeformProjectionMaterialOptions = {},
): readonly FreeformProjectionOverlay[] {
  return eligiblePaintedExteriorMeshes(assetRoot, anchor.vehicleView).map(
    (source) =>
      createFreeformProjectionOverlay(
        source,
        assetRoot,
        artwork,
        anchor,
        options,
      ),
  )
}

function materialForIntersection(
  mesh: Mesh,
  hit: Intersection<Object3D>,
): Material | null {
  if (!Array.isArray(mesh.material)) return mesh.material
  const materialIndex = hit.face?.materialIndex ?? 0
  return mesh.material[materialIndex] ?? null
}

function isEligibleExteriorMaterial(
  material: Material,
  vehicleView: VehicleView,
): boolean {
  return (
    vehicleMaterialRole(material.name, vehicleView) === 'paint' ||
    (vehicleView === 'closed' &&
      closedModelExteriorMaterials.has(material.name))
  )
}

function barycentricForIntersection(
  mesh: Mesh,
  hit: Intersection<Object3D>,
): readonly [number, number, number] | null {
  if (!hit.face) return null
  const localPoint = mesh.worldToLocal(hit.point.clone())
  const a = mesh.getVertexPosition(hit.face.a, new Vector3())
  const b = mesh.getVertexPosition(hit.face.b, new Vector3())
  const c = mesh.getVertexPosition(hit.face.c, new Vector3())
  const barycentric = Triangle.getBarycoord(localPoint, a, b, c, new Vector3())
  if (!barycentric || !finiteTuple(barycentric.toArray())) return null
  const sum = barycentric.x + barycentric.y + barycentric.z
  if (Math.abs(sum) <= 1e-12) return null
  return [barycentric.x / sum, barycentric.y / sum, barycentric.z / sum]
}

function stableSurfaceTangent(
  normal: Vector3,
  requestedReference?: Vector3,
): Vector3 {
  if (requestedReference) {
    const projected = requestedReference
      .clone()
      .addScaledVector(normal, -requestedReference.dot(normal))
    if (projected.lengthSq() > 1e-10) return projected.normalize()
  }

  const references = [
    new Vector3(1, 0, 0),
    new Vector3(0, 0, -1),
    new Vector3(0, 1, 0),
  ]
  references.sort(
    (left, right) => Math.abs(left.dot(normal)) - Math.abs(right.dot(normal)),
  )
  return references[0]
    .addScaledVector(normal, -references[0].dot(normal))
    .normalize()
}

function assertProjectionSize(size: FreeformVehicleProjectionSize) {
  if (
    !Number.isFinite(size.width) ||
    !Number.isFinite(size.height) ||
    !Number.isFinite(size.depth) ||
    size.width <= 0 ||
    size.height <= 0 ||
    size.depth <= 0
  ) {
    throw new RangeError(
      'Freeform projection width, height, and depth must be positive finite values.',
    )
  }
}

function finiteTuple(value: readonly number[]): boolean {
  return value.length > 0 && value.every(Number.isFinite)
}

function textureAspectRatio(texture: Texture): number | null {
  const image = texture.image as
    | {
        width?: number
        height?: number
        naturalWidth?: number
        naturalHeight?: number
        videoWidth?: number
        videoHeight?: number
      }
    | undefined
  if (!image) return null
  const width = image.naturalWidth ?? image.videoWidth ?? image.width
  const height = image.naturalHeight ?? image.videoHeight ?? image.height
  if (
    width === undefined ||
    height === undefined ||
    !Number.isFinite(width) ||
    !Number.isFinite(height) ||
    width <= 0 ||
    height <= 0
  ) {
    return null
  }
  return width / height
}

function validAspectRatio(value: number): number {
  if (!Number.isFinite(value) || value <= 0) {
    throw new RangeError(
      'Artwork aspect ratio must be a positive finite value.',
    )
  }
  return value
}

function normalizeDegrees(value: number): number {
  if (!Number.isFinite(value)) return 0
  return ((((value + 180) % 360) + 360) % 360) - 180
}

function rotationCosSin(rotationDegrees: number): Vector2 {
  const radians = (normalizeDegrees(rotationDegrees) * Math.PI) / 180
  return new Vector2(Math.cos(radians), Math.sin(radians))
}

function vectorTuple(vector: Vector3): FreeformVector3 {
  return [vector.x, vector.y, vector.z]
}

function quaternionTuple(quaternion: Quaternion): FreeformQuaternion {
  return [quaternion.x, quaternion.y, quaternion.z, quaternion.w]
}

function clamp(value: number, minimum: number, maximum: number): number {
  return Math.min(Math.max(value, minimum), maximum)
}

const freeformProjectionVertexShader = /* glsl */ `
  uniform mat4 uMeshToModel;
  uniform mat4 uModelToMesh;
  uniform mat3 uMeshNormalToModel;
  uniform float uSurfaceOffset;

  varying vec3 vModelPosition;
  varying vec3 vModelNormal;

  void main() {
    vModelPosition = (uMeshToModel * vec4(position, 1.0)).xyz;
    vModelNormal = normalize(uMeshNormalToModel * normal);
    vec3 displacedModelPosition = vModelPosition + vModelNormal * uSurfaceOffset;
    vec3 displacedLocalPosition = (uModelToMesh * vec4(displacedModelPosition, 1.0)).xyz;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(displacedLocalPosition, 1.0);
  }
`

const freeformProjectionFragmentShader = /* glsl */ `
  uniform sampler2D uArtwork;
  uniform mat4 uModelToProjector;
  uniform vec3 uProjectorNormal;
  uniform vec2 uProjectionSize;
  uniform float uProjectionDepth;
  uniform float uProjectionDepthAhead;
  uniform vec2 uRotationCosSin;
  uniform float uArtworkAspectRatio;
  uniform float uArtworkFlipY;
  uniform float uOpacity;
  uniform float uAlphaCutoff;
  uniform float uFacingThreshold;

  varying vec3 vModelPosition;
  varying vec3 vModelNormal;

  void main() {
    vec3 projectorPoint = (uModelToProjector * vec4(vModelPosition, 1.0)).xyz;
    if (
      projectorPoint.z < -uProjectionDepth ||
      projectorPoint.z > uProjectionDepthAhead
    ) discard;
    if (dot(normalize(vModelNormal), normalize(uProjectorNormal)) < uFacingThreshold) discard;

    vec2 rotatedPoint = vec2(
      uRotationCosSin.x * projectorPoint.x - uRotationCosSin.y * projectorPoint.y,
      uRotationCosSin.y * projectorPoint.x + uRotationCosSin.x * projectorPoint.y
    );
    vec2 placementUv = vec2(
      0.5 + rotatedPoint.x / uProjectionSize.x,
      0.5 - rotatedPoint.y / uProjectionSize.y
    );
    if (
      placementUv.x < 0.0 || placementUv.x > 1.0 ||
      placementUv.y < 0.0 || placementUv.y > 1.0
    ) discard;

    float placementAspectRatio = uProjectionSize.x / uProjectionSize.y;
    vec2 containedSize = vec2(1.0);
    if (uArtworkAspectRatio > placementAspectRatio) {
      containedSize.y = placementAspectRatio / uArtworkAspectRatio;
    } else {
      containedSize.x = uArtworkAspectRatio / placementAspectRatio;
    }
    vec2 artworkUv = (placementUv - vec2(0.5)) / containedSize + vec2(0.5);
    if (
      artworkUv.x < 0.0 || artworkUv.x > 1.0 ||
      artworkUv.y < 0.0 || artworkUv.y > 1.0
    ) discard;

    vec2 textureUv = vec2(
      artworkUv.x,
      uArtworkFlipY > 0.5 ? artworkUv.y : 1.0 - artworkUv.y
    );
    vec4 artwork = sRGBTransferEOTF(texture2D(uArtwork, textureUv));
    artwork.a *= uOpacity;
    if (artwork.a < uAlphaCutoff) discard;
    gl_FragColor = artwork;
    #include <colorspace_fragment>
  }
`
