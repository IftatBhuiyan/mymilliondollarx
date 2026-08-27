import {
  Bounds,
  Environment,
  Html,
  Lightformer,
  OrbitControls,
  useBounds,
  useGLTF,
} from '@react-three/drei'
import { Canvas, type ThreeEvent, useThree } from '@react-three/fiber'
import {
  Component,
  Suspense,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import {
  ACESFilmicToneMapping,
  Box3,
  Camera,
  CanvasTexture,
  Color,
  DoubleSide,
  FrontSide,
  Group,
  LinearFilter,
  LinearMipmapLinearFilter,
  Material,
  MathUtils,
  Mesh,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  Object3D,
  Plane,
  Quaternion,
  Raycaster,
  SRGBColorSpace,
  Texture,
  Vector2,
  Vector3,
  type Intersection,
} from 'three'
import {
  PROVISIONAL_PANEL_SPECS,
  MINIMUM_PRINT_HEIGHT_INCHES,
  MINIMUM_PRINT_WIDTH_INCHES,
  movePlacementFromPanelPoints,
  normalizeRotationDegrees,
  resizePlacementFromPanelPoints,
  rotatePlacementFromPanelPoints,
  type Placement,
  type PlacementPanelPoint,
  type PlacementSurfaceAnchor,
  type PlacementUpdate,
  type ProvisionalPanelId,
} from '../domain/placement'
import {
  canonicalVehicleMaterialName,
  vehicleMaterialRole,
} from '../domain/vehicleMaterials'
import {
  classifyVehiclePlacementTarget,
  createFreeformProjectionOverlays,
  createFreeformVehiclePlacementAnchor,
  freeformModelToProjectorMatrix,
  projectModelPointToFreeformArtworkUv,
  type FreeformProjectionOverlay,
} from './freeformVehiclePlacement'

export type VehiclePresentation = 'campaign' | 'placement'
export type VehiclePreviewSurface =
  'front' | 'rear' | 'driver-side' | 'passenger-side'

type VehicleStageProps = {
  reducedMotion: boolean
  vehicleView: 'open' | 'closed'
  presentation?: VehiclePresentation
  previewSurface?: VehiclePreviewSurface
  orbitEnabled?: boolean
  placementLayers?: readonly VehiclePlacementLayer[]
}

export type VehiclePlacementLayer = {
  readonly id: string
  readonly panel: ProvisionalPanelId
  readonly freeform?: boolean
  readonly placements: readonly Placement[]
  readonly selectedId?: string | null
  readonly interactive?: boolean
  readonly onSelect?: (placementId: string | null) => void
  readonly onUpdate?: (
    placementId: string,
    update: PlacementUpdate,
    recordHistory: boolean,
  ) => void
  readonly onDelete?: (placementId: string) => void
  readonly onSurfaceStatus?: (message: string, kind: 'error' | 'status') => void
}

const deepBluePaint = '#063b8f'
const studioWhite = '#ffffff'

type PlacementAnchor = {
  readonly position: readonly [number, number, number]
  readonly rotation: readonly [number, number, number]
  readonly width: number
}

const placementAnchors: Partial<Record<ProvisionalPanelId, PlacementAnchor>> = {
  'driver-front-door': sideAnchor(0.966, 0.79, 0.47, 0.94),
  'driver-rear-door': sideAnchor(0.9615, 0.8, -0.48, 0.82),
  'passenger-front-door': sideAnchor(-0.966, 0.79, 0.47, 0.94),
  'passenger-rear-door': sideAnchor(-0.9615, 0.8, -0.48, 0.82),
}

function sideAnchor(
  x: number,
  y: number,
  z: number,
  width: number,
): PlacementAnchor {
  const facesDriverSide = x > 0
  return {
    position: [x, y, z],
    rotation: [0, facesDriverSide ? Math.PI / 2 : -Math.PI / 2, 0],
    width,
  }
}

function matchesFrontLampEmitter(materialName: string) {
  return ['vehiclelights2', 'vehiclelights3', 'Color_B06'].includes(
    materialName,
  )
}

class SceneErrorBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { failed: boolean }
> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}

const modelPaths = {
  open: `${import.meta.env.BASE_URL}models/model-x.glb`,
  closed: `${import.meta.env.BASE_URL}models/model-x-closed.glb`,
} as const

function tuneVehicleMaterial(
  material: Material,
  vehicleView: 'open' | 'closed',
) {
  if (!(material instanceof MeshStandardMaterial)) return material.clone()

  const role = vehicleMaterialRole(material.name, vehicleView)
  const canonicalName = canonicalVehicleMaterialName(material.name)
  if (role === 'paint') {
    const closedHood = vehicleView === 'closed' && canonicalName === 'Color_M00'
    return new MeshPhysicalMaterial({
      name: material.name,
      color: new Color(deepBluePaint),
      metalness: closedHood ? 0.12 : 0.22,
      roughness: closedHood ? 0.48 : 0.27,
      clearcoat: closedHood ? 0.65 : 1,
      clearcoatRoughness: closedHood ? 0.3 : 0.1,
      envMapIntensity: closedHood ? 0.45 : 1.25,
      side: material.side,
      vertexColors: material.vertexColors,
    })
  }

  if (role === 'window-glass') {
    return new MeshPhysicalMaterial({
      name: material.name,
      color: new Color('#223242'),
      metalness: 0,
      roughness: 0.14,
      transmission: 0.54,
      thickness: 0.015,
      ior: 1.45,
      transparent: true,
      opacity: 0.46,
      depthWrite: false,
      envMapIntensity: 0.9,
      specularIntensity: 1,
      specularColor: new Color('#f4f8ff'),
      clearcoat: 1,
      clearcoatRoughness: 0.04,
      side: vehicleView === 'open' ? DoubleSide : FrontSide,
      vertexColors: material.vertexColors,
    })
  }

  if (role === 'cream-seat') {
    const edgeDetail = canonicalName === 'g_seat__spec'
    return new MeshPhysicalMaterial({
      name: material.name,
      color: new Color(edgeDetail ? '#e4dacb' : '#eee5d6'),
      emissive: new Color(edgeDetail ? '#514b43' : '#625b50'),
      emissiveIntensity: edgeDetail ? 0.12 : 0.2,
      metalness: 0,
      roughness: edgeDetail ? 0.68 : 0.76,
      sheen: edgeDetail ? 0.1 : 0.18,
      sheenRoughness: 0.82,
      sheenColor: new Color('#fffaf0'),
      envMapIntensity: 0.65,
      side: material.side,
      vertexColors: material.vertexColors,
    })
  }

  if (role === 'cream-headliner') {
    return new MeshPhysicalMaterial({
      name: material.name,
      color: new Color('#e2dbcf'),
      metalness: 0,
      roughness: 0.91,
      sheen: 0.28,
      sheenRoughness: 0.95,
      sheenColor: new Color('#fffaf0'),
      envMapIntensity: 0.45,
      side: material.side,
      vertexColors: material.vertexColors,
    })
  }

  if (role === 'front-lamp') {
    const lowerEmitter = canonicalName === 'vehiclelights3'
    const darkReflector = canonicalName === 'vehiclelights4'
    const brightEmitter = matchesFrontLampEmitter(canonicalName)
    return new MeshPhysicalMaterial({
      name: material.name,
      color: new Color(lowerEmitter ? '#8797aa' : '#111820'),
      emissive: new Color(brightEmitter ? '#dcecff' : '#000000'),
      emissiveIntensity: darkReflector
        ? 0
        : canonicalName === 'Color_B06'
          ? 0.8
          : canonicalName === 'vehiclelights2'
            ? 0.85
            : 0.55,
      metalness: darkReflector ? 0.02 : 0.04,
      roughness: darkReflector ? 0.26 : 0.12,
      transparent: lowerEmitter,
      opacity: lowerEmitter ? 0.52 : 1,
      depthWrite: !lowerEmitter,
      clearcoat: 0.78,
      clearcoatRoughness: 0.1,
      envMapIntensity: darkReflector ? 0.45 : 0.5,
      side: material.side,
      vertexColors: material.vertexColors,
    })
  }

  if (role === 'lamp-lens') {
    return new MeshPhysicalMaterial({
      name: material.name,
      color: new Color('#cfd9e4'),
      emissive: new Color('#000000'),
      emissiveIntensity: 0,
      metalness: 0,
      roughness: 0.08,
      transmission: 0.82,
      thickness: 0.01,
      ior: 1.46,
      transparent: true,
      opacity: 0.24,
      depthWrite: false,
      clearcoat: 0.82,
      clearcoatRoughness: 0.06,
      envMapIntensity: 0.52,
      side: FrontSide,
      vertexColors: material.vertexColors,
    })
  }

  if (role === 'lamp-reflector') {
    const tuned = material.clone()
    tuned.color = new Color('#d4dce5')
    tuned.metalness = 0.1
    tuned.roughness = 0.18
    tuned.envMapIntensity = 0.9
    return tuned
  }

  if (role === 'rear-lamp-lens') {
    const smokedCover = canonicalName.startsWith('Translucent_Glass_Gray_')
    return new MeshPhysicalMaterial({
      name: material.name,
      color: new Color(smokedCover ? '#1a2028' : '#64101b'),
      emissive: new Color('#000000'),
      emissiveIntensity: 0,
      metalness: 0,
      roughness: smokedCover ? 0.1 : 0.14,
      transmission: smokedCover ? 0.5 : 0.38,
      thickness: 0.022,
      ior: 1.46,
      transparent: true,
      opacity: smokedCover ? 0.28 : 0.74,
      depthWrite: false,
      clearcoat: 0.88,
      clearcoatRoughness: 0.08,
      envMapIntensity: 0.55,
      side: FrontSide,
      vertexColors: material.vertexColors,
    })
  }

  if (role === 'rear-lamp') {
    const centerBrakeStrip =
      canonicalName === 'Color_A05' || canonicalName === 'Color_A05_1'
    return new MeshPhysicalMaterial({
      name: material.name,
      color: new Color('#b40f28'),
      emissive: new Color('#ff173c'),
      emissiveIntensity: centerBrakeStrip ? 0.34 : 0.58,
      metalness: 0,
      roughness: 0.18,
      transparent: material.transparent,
      opacity: material.transparent ? Math.max(material.opacity, 0.78) : 1,
      depthWrite: !material.transparent,
      clearcoat: 0.86,
      clearcoatRoughness: 0.08,
      envMapIntensity: 0.62,
      side: material.side,
      vertexColors: material.vertexColors,
    })
  }

  const tuned = material.clone()
  if (role === 'trim') {
    tuned.color = new Color('#0b0f14')
    tuned.metalness = 0.08
    tuned.roughness = canonicalName === 'Matte__FF000000' ? 0.62 : 0.46
    tuned.envMapIntensity = canonicalName === 'Matte__FF000000' ? 0.55 : 0.35
  } else if (role === 'pillar') {
    tuned.color = new Color('#10151c')
    tuned.metalness = 0.04
    tuned.roughness = 0.58
    tuned.envMapIntensity = 0.48
  } else if (role === 'tire') {
    tuned.color = new Color('#07090d')
    tuned.metalness = 0
    tuned.roughness = 0.9
    tuned.envMapIntensity = 0.28
  } else if (role === 'wheel') {
    tuned.color = new Color('#151b23')
    tuned.metalness = 0.82
    tuned.roughness = 0.27
    tuned.envMapIntensity = 1.1
  } else if (role === 'rotor') {
    tuned.color = new Color('#252b33')
    tuned.metalness = 0.72
    tuned.roughness = 0.34
  } else if (role === 'caliper') {
    tuned.color = new Color('#a7472d')
    tuned.metalness = 0.12
    tuned.roughness = 0.34
  } else if (role === 'dark-fabric') {
    tuned.color = new Color('#20242b')
    tuned.metalness = 0
    tuned.roughness = 0.82
  } else if (role === 'dash') {
    tuned.color = new Color('#1a1f26')
    tuned.metalness = 0
    tuned.roughness = 0.6
  } else if (role === 'carpet') {
    tuned.color = new Color('#0c1015')
    tuned.metalness = 0
    tuned.roughness = 0.94
  }
  return tuned
}

function placementRotation(previewSurface: VehiclePreviewSurface) {
  if (previewSurface === 'driver-side') return -53
  if (previewSurface === 'passenger-side') return 127
  if (previewSurface === 'rear') return 152
  return -28
}

function ModelX({
  vehicleView,
  presentation = 'campaign',
  previewSurface = 'driver-side',
  placementLayers = [],
}: Pick<
  VehicleStageProps,
  'vehicleView' | 'presentation' | 'previewSurface' | 'placementLayers'
>) {
  const modelPath = modelPaths[vehicleView]
  const { scene } = useGLTF(modelPath)
  const normalized = useMemo(() => {
    const clone = scene.clone(true)
    const box = new Box3().setFromObject(clone)
    const size = box.getSize(new Vector3())
    const center = box.getCenter(new Vector3())
    const scale = 4 / Math.max(size.x, size.y, size.z)
    clone.position.set(-center.x, -box.min.y, -center.z)
    const modelOffset = clone.position.clone()
    const root = new Group()
    root.scale.setScalar(scale)
    root.add(clone)
    const materialCache = new Map<Material, Material>()
    const ownedMaterials = new Set<Material>()
    clone.traverse((child) => {
      if (child instanceof Mesh) {
        child.castShadow = true
        child.receiveShadow = true
        const materials = Array.isArray(child.material)
          ? child.material
          : [child.material]
        const tunedMaterials = materials.map((material) => {
          const cached = materialCache.get(material)
          if (cached) return cached
          const tuned = tuneVehicleMaterial(material, vehicleView)
          materialCache.set(material, tuned)
          ownedMaterials.add(tuned)
          return tuned
        })
        child.material = Array.isArray(child.material)
          ? tunedMaterials
          : tunedMaterials[0]
      }
    })
    return { root, model: clone, modelOffset, ownedMaterials }
  }, [scene, vehicleView])

  useEffect(
    () => () => {
      normalized.ownedMaterials.forEach((material) => material.dispose())
    },
    [normalized],
  )

  const rotationY = MathUtils.degToRad(
    presentation === 'placement' ? placementRotation(previewSurface) : -28,
  )

  return (
    <group rotation={[0, rotationY, 0]}>
      <VehicleModelObject
        normalized={normalized}
        placementLayers={placementLayers}
      />
    </group>
  )
}

type NormalizedVehicleModel = {
  readonly root: Group
  readonly model: Group
  readonly modelOffset: Vector3
  readonly ownedMaterials: Set<Material>
}

type FreeformMoveGesture = {
  readonly pointerId: number
  readonly layer: VehiclePlacementLayer
  readonly placement: Placement
  historyRecorded: boolean
}

function VehicleModelObject({
  normalized,
  placementLayers,
}: {
  normalized: NormalizedVehicleModel
  placementLayers: readonly VehiclePlacementLayer[]
}) {
  const { camera } = useThree()
  const moveGestureRef = useRef<FreeformMoveGesture | null>(null)
  const autoAnchorAttemptRef = useRef<string | null>(null)
  const freeformLayers = placementLayers.filter((layer) => layer.freeform)
  const legacyLayers = placementLayers.filter((layer) => !layer.freeform)
  const interactiveLayer = freeformLayers.find(
    (layer) => layer.interactive && layer.onUpdate,
  )
  const placementAwaitingAnchor = interactiveLayer?.placements.find(
    (placement) =>
      placement.id === interactiveLayer.selectedId && !placement.surfaceAnchor,
  )

  function placementForPointer(
    layer: VehiclePlacementLayer,
    modelPoint: Vector3,
  ) {
    for (const placement of [...layer.placements].reverse()) {
      if (
        placement.surfaceAnchor &&
        projectModelPointToFreeformArtworkUv(
          placement.surfaceAnchor,
          modelPoint,
        )
      ) {
        return placement
      }
    }
    return (
      layer.placements.find((item) => item.id === layer.selectedId) ??
      [...layer.placements].reverse().find((item) => !item.surfaceAnchor) ??
      null
    )
  }

  function anchorFromIntersection(
    closest: Intersection<Object3D>,
    placement: Placement,
    reportIneligible = true,
  ): PlacementSurfaceAnchor | null {
    const anchor = surfaceAnchorFromIntersection(
      closest,
      placement,
      normalized.model,
      camera,
    )
    if (!anchor) {
      if (reportIneligible) {
        interactiveLayer?.onSurfaceStatus?.(
          'That point is not eligible painted bodywork. Choose a visible painted exterior surface, not glass, lamps, wheels, brakes, cameras, or sensors.',
          'error',
        )
      }
      return null
    }
    return anchor
  }

  function anchorFromEvent(
    event: ThreeEvent<PointerEvent>,
    placement: Placement,
  ): PlacementSurfaceAnchor | null {
    const closest = event.intersections[0]
    return closest ? anchorFromIntersection(closest, placement) : null
  }

  useEffect(() => {
    if (!interactiveLayer?.onUpdate || !placementAwaitingAnchor) return
    const attemptKey = `${interactiveLayer.id}:${placementAwaitingAnchor.id}`
    if (autoAnchorAttemptRef.current === attemptKey) return
    autoAnchorAttemptRef.current = attemptKey

    camera.updateMatrixWorld()
    normalized.root.updateWorldMatrix(true, true)
    const raycaster = new Raycaster()
    const candidates = [
      new Vector2(0, -0.06),
      new Vector2(-0.18, -0.03),
      new Vector2(0.18, -0.03),
      new Vector2(-0.32, 0.02),
      new Vector2(0.32, 0.02),
      new Vector2(0, 0.12),
    ]

    for (const candidate of candidates) {
      raycaster.setFromCamera(candidate, camera)
      const closest = raycaster.intersectObject(normalized.model, true)[0]
      if (!closest) continue
      const anchor = surfaceAnchorFromIntersection(
        closest,
        placementAwaitingAnchor,
        normalized.model,
        camera,
      )
      if (!anchor) continue
      interactiveLayer.onUpdate(
        placementAwaitingAnchor.id,
        {
          surfaceAnchor: anchor,
          rotationDegrees: anchor.rotationDegrees,
        },
        true,
      )
      interactiveLayer.onSurfaceStatus?.(
        'Artwork was placed on visible painted bodywork. Drag it to choose a different eligible location.',
        'status',
      )
      return
    }

    interactiveLayer.onSurfaceStatus?.(
      'Move the camera until painted bodywork is visible, then click the car to place the artwork.',
      'status',
    )
  }, [
    camera,
    interactiveLayer,
    normalized.model,
    normalized.root,
    placementAwaitingAnchor,
  ])

  function updateSurfaceAnchor(
    gesture: FreeformMoveGesture,
    anchor: PlacementSurfaceAnchor,
  ) {
    gesture.layer.onUpdate?.(
      gesture.placement.id,
      {
        surfaceAnchor: anchor,
        rotationDegrees: anchor.rotationDegrees,
      },
      !gesture.historyRecorded,
    )
    gesture.historyRecorded = true
    gesture.layer.onSurfaceStatus?.(
      'Branding is attached to the painted vehicle surface.',
      'status',
    )
  }

  function startFreeformMove(event: ThreeEvent<PointerEvent>) {
    const layer = interactiveLayer
    if (!layer?.onUpdate) return
    const closest = event.intersections[0]
    if (!closest) return
    const modelPoint = normalized.model.worldToLocal(closest.point.clone())
    const placement = placementForPointer(layer, modelPoint)
    if (!placement) {
      layer.onSurfaceStatus?.(
        'Add a text or image draft first, then choose its painted location.',
        'error',
      )
      return
    }
    const anchor = anchorFromEvent(event, placement)
    if (!anchor) return

    event.stopPropagation()
    const pointerTarget = event.target as
      | (EventTarget & {
          setPointerCapture?: (pointerId: number) => void
        })
      | null
    pointerTarget?.setPointerCapture?.(event.pointerId)
    layer.onSelect?.(placement.id)
    const gesture: FreeformMoveGesture = {
      pointerId: event.pointerId,
      layer,
      placement,
      historyRecorded: false,
    }
    moveGestureRef.current = gesture
    updateSurfaceAnchor(gesture, anchor)
  }

  function moveFreeformPlacement(event: ThreeEvent<PointerEvent>) {
    const gesture = moveGestureRef.current
    if (!gesture || gesture.pointerId !== event.pointerId) return
    const anchor = anchorFromEvent(event, gesture.placement)
    if (!anchor) return
    event.stopPropagation()
    updateSurfaceAnchor(gesture, anchor)
  }

  function endFreeformMove(event: ThreeEvent<PointerEvent>) {
    const gesture = moveGestureRef.current
    if (!gesture || gesture.pointerId !== event.pointerId) return
    event.stopPropagation()
    const pointerTarget = event.target as
      | (EventTarget & {
          releasePointerCapture?: (pointerId: number) => void
        })
      | null
    pointerTarget?.releasePointerCapture?.(event.pointerId)
    moveGestureRef.current = null
  }

  return (
    <primitive
      object={normalized.root}
      onPointerDown={interactiveLayer ? startFreeformMove : undefined}
      onPointerMove={interactiveLayer ? moveFreeformPlacement : undefined}
      onPointerUp={interactiveLayer ? endFreeformMove : undefined}
      onPointerCancel={interactiveLayer ? endFreeformMove : undefined}
    >
      {freeformLayers.map((layer) => (
        <FreeformVehiclePlacementLayer
          key={layer.id}
          assetRoot={normalized.model}
          modelOffset={normalized.modelOffset}
          layer={layer}
        />
      ))}
      <group position={normalized.modelOffset.toArray()}>
        {legacyLayers.map((layer) => (
          <VehiclePlacementAnchor key={layer.id} layer={layer} />
        ))}
      </group>
    </primitive>
  )
}

const METERS_PER_INCH = 0.0254

function projectionSizeForPlacement(placement: Placement) {
  if (placement.surfaceAnchor) {
    return { ...placement.surfaceAnchor.projectionSize }
  }
  const panel = PROVISIONAL_PANEL_SPECS[placement.panel]
  const width =
    (placement.requestedWidthInches ??
      panel.referenceWidthInches * placement.width) * METERS_PER_INCH
  const height =
    (placement.requestedHeightInches ??
      panel.referenceHeightInches * placement.height) * METERS_PER_INCH
  return {
    width,
    height,
    depth: MathUtils.clamp(Math.max(width, height) * 0.45, 0.08, 0.45),
  }
}

function surfaceAnchorFromIntersection(
  closest: Intersection<Object3D>,
  placement: Placement,
  assetRoot: Group,
  camera: Camera,
): PlacementSurfaceAnchor | null {
  const classification = classifyVehiclePlacementTarget(closest, 'closed')
  if (!classification.eligible) return null

  const cameraRight = new Vector3(1, 0, 0)
    .applyQuaternion(camera.getWorldQuaternion(new Quaternion()))
    .normalize()
  return createFreeformVehiclePlacementAnchor({
    hit: closest,
    assetRoot,
    projectionSize: projectionSizeForPlacement(placement),
    rotationDegrees: placement.rotationDegrees,
    normalThreshold: 0.2,
    referenceRightWorld: cameraRight,
  })
}

function FreeformVehiclePlacementLayer({
  assetRoot,
  modelOffset,
  layer,
}: {
  assetRoot: Group
  modelOffset: Vector3
  layer: VehiclePlacementLayer
}) {
  const selectedPlacement = layer.placements.find(
    (placement) => placement.id === layer.selectedId,
  )

  return (
    <>
      {layer.placements.map((placement) =>
        placement.surfaceAnchor ? (
          <FreeformProjectedPlacement
            key={placement.id}
            anchor={placement.surfaceAnchor}
            assetRoot={assetRoot}
            placement={placement}
          />
        ) : null,
      )}
      {layer.interactive && selectedPlacement?.surfaceAnchor ? (
        <group position={modelOffset.toArray()}>
          <FreeformPlacementHandles
            anchor={selectedPlacement.surfaceAnchor}
            assetRoot={assetRoot}
            layer={layer}
            placement={selectedPlacement}
          />
        </group>
      ) : null}
    </>
  )
}

function FreeformProjectedPlacement({
  anchor,
  assetRoot,
  placement,
}: {
  anchor: PlacementSurfaceAnchor
  assetRoot: Group
  placement: Placement
}) {
  const { invalidate } = useThree()
  const { aspectRatio, texture } = usePlacementTexture(placement)
  const overlaysRef = useRef<readonly FreeformProjectionOverlay[]>([])
  const [creationAnchor] = useState(anchor)

  useLayoutEffect(() => {
    if (!texture || creationAnchor.vehicleView !== 'closed') return
    const overlays = createFreeformProjectionOverlays(
      assetRoot,
      texture,
      creationAnchor,
      { artworkAspectRatio: aspectRatio ?? undefined },
    )
    overlaysRef.current = overlays
    overlays.forEach((overlay) => overlay.attach())
    invalidate()
    return () => {
      overlays.forEach((overlay) => overlay.dispose())
      overlaysRef.current = []
      invalidate()
    }
  }, [
    aspectRatio,
    assetRoot,
    creationAnchor,
    invalidate,
    placement.id,
    texture,
  ])

  useLayoutEffect(() => {
    overlaysRef.current.forEach((overlay) => overlay.updateAnchor(anchor))
    invalidate()
  }, [anchor, invalidate])

  return null
}

type FreeformHandleGesture = {
  readonly anchor: PlacementSurfaceAnchor
  readonly mode: 'resize' | 'rotate'
  readonly placement: Placement
  readonly pointerId: number
  readonly startProjectorPoint: Vector3
  historyRecorded: boolean
}

function FreeformPlacementHandles({
  anchor,
  assetRoot,
  layer,
  placement,
}: {
  anchor: PlacementSurfaceAnchor
  assetRoot: Group
  layer: VehiclePlacementLayer
  placement: Placement
}) {
  const gestureRef = useRef<FreeformHandleGesture | null>(null)
  const width = anchor.projectionSize.width
  const height = anchor.projectionSize.height
  const handleSize = MathUtils.clamp(
    Math.min(width, height) * 0.15,
    0.035,
    0.08,
  )
  const rotation = -MathUtils.degToRad(anchor.rotationDegrees)

  function projectorPointFromEvent(event: ThreeEvent<PointerEvent>) {
    const worldOrigin = assetRoot.localToWorld(
      new Vector3().fromArray(anchor.position),
    )
    const worldNormal = new Vector3()
      .fromArray(anchor.normal)
      .transformDirection(assetRoot.matrixWorld)
    const worldPoint = event.ray.intersectPlane(
      new Plane().setFromNormalAndCoplanarPoint(worldNormal, worldOrigin),
      new Vector3(),
    )
    if (!worldPoint) return null
    const modelPoint = assetRoot.worldToLocal(worldPoint.clone())
    return modelPoint.applyMatrix4(freeformModelToProjectorMatrix(anchor))
  }

  function startHandleGesture(
    event: ThreeEvent<PointerEvent>,
    mode: FreeformHandleGesture['mode'],
  ) {
    if (!layer.onUpdate) return
    assetRoot.updateWorldMatrix(true, false)
    const startProjectorPoint = projectorPointFromEvent(event)
    if (!startProjectorPoint) return
    event.stopPropagation()
    const pointerTarget = event.target as
      | (EventTarget & {
          setPointerCapture?: (pointerId: number) => void
        })
      | null
    pointerTarget?.setPointerCapture?.(event.pointerId)
    gestureRef.current = {
      anchor,
      mode,
      placement,
      pointerId: event.pointerId,
      startProjectorPoint,
      historyRecorded: false,
    }
  }

  function moveHandleGesture(event: ThreeEvent<PointerEvent>) {
    const gesture = gestureRef.current
    if (!gesture || gesture.pointerId !== event.pointerId || !layer.onUpdate) {
      return
    }
    const currentPoint = projectorPointFromEvent(event)
    if (!currentPoint) return
    event.stopPropagation()
    const currentAnchor = gesture.anchor

    let update: PlacementUpdate
    if (gesture.mode === 'resize') {
      const nextWidth = MathUtils.clamp(
        currentAnchor.projectionSize.width +
          2 * (currentPoint.x - gesture.startProjectorPoint.x),
        MINIMUM_PRINT_WIDTH_INCHES * METERS_PER_INCH,
        4,
      )
      const nextHeight = MathUtils.clamp(
        currentAnchor.projectionSize.height -
          2 * (currentPoint.y - gesture.startProjectorPoint.y),
        MINIMUM_PRINT_HEIGHT_INCHES * METERS_PER_INCH,
        4,
      )
      const requestedWidthInches = nextWidth / METERS_PER_INCH
      const requestedHeightInches = nextHeight / METERS_PER_INCH
      update = {
        width: MathUtils.clamp(
          requestedWidthInches /
            PROVISIONAL_PANEL_SPECS[placement.panel].referenceWidthInches,
          0.0001,
          1,
        ),
        height: MathUtils.clamp(
          requestedHeightInches /
            PROVISIONAL_PANEL_SPECS[placement.panel].referenceHeightInches,
          0.0001,
          1,
        ),
        requestedWidthInches,
        requestedHeightInches,
        surfaceAnchor: {
          ...currentAnchor,
          projectionSize: {
            ...currentAnchor.projectionSize,
            width: nextWidth,
            height: nextHeight,
          },
        },
      }
    } else {
      const angleAt = (point: Vector3) => Math.atan2(point.y, point.x)
      const deltaDegrees = MathUtils.radToDeg(
        angleAt(currentPoint) - angleAt(gesture.startProjectorPoint),
      )
      let rotationDegrees = normalizeRotationDegrees(
        currentAnchor.rotationDegrees - deltaDegrees,
      )
      if (event.nativeEvent.shiftKey) {
        rotationDegrees = normalizeRotationDegrees(
          Math.round(rotationDegrees / 15) * 15,
        )
      }
      update = {
        rotationDegrees,
        surfaceAnchor: { ...currentAnchor, rotationDegrees },
      }
    }

    layer.onUpdate(gesture.placement.id, update, !gesture.historyRecorded)
    gesture.historyRecorded = true
  }

  function endHandleGesture(event: ThreeEvent<PointerEvent>) {
    const gesture = gestureRef.current
    if (!gesture || gesture.pointerId !== event.pointerId) return
    event.stopPropagation()
    const pointerTarget = event.target as
      | (EventTarget & {
          releasePointerCapture?: (pointerId: number) => void
        })
      | null
    pointerTarget?.releasePointerCapture?.(event.pointerId)
    gestureRef.current = null
  }

  return (
    <group position={[...anchor.position]} quaternion={[...anchor.quaternion]}>
      <group rotation={[0, 0, rotation]}>
        <mesh
          position={[width / 2, -height / 2, 0.012]}
          renderOrder={8}
          onPointerDown={(event) => startHandleGesture(event, 'resize')}
          onPointerMove={moveHandleGesture}
          onPointerUp={endHandleGesture}
          onPointerCancel={endHandleGesture}
        >
          <planeGeometry args={[handleSize, handleSize]} />
          <meshBasicMaterial
            color="#ffffff"
            depthTest={false}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
        <mesh
          position={[0, height / 2 + handleSize * 1.8, 0.012]}
          renderOrder={8}
          onPointerDown={(event) => startHandleGesture(event, 'rotate')}
          onPointerMove={moveHandleGesture}
          onPointerUp={endHandleGesture}
          onPointerCancel={endHandleGesture}
        >
          <circleGeometry args={[handleSize * 0.6, 24]} />
          <meshBasicMaterial
            color="#c51f30"
            depthTest={false}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      </group>
    </group>
  )
}

function VehiclePlacementAnchor({ layer }: { layer: VehiclePlacementLayer }) {
  const anchor = placementAnchors[layer.panel]
  return anchor ? (
    <CalibratedVehiclePlacementAnchor anchor={anchor} layer={layer} />
  ) : null
}

function CalibratedVehiclePlacementAnchor({
  anchor,
  layer,
}: {
  anchor: PlacementAnchor
  layer: VehiclePlacementLayer
}) {
  const panelSpec = PROVISIONAL_PANEL_SPECS[layer.panel]
  const anchorRef = useRef<Group>(null)
  const gestureRef = useRef<PlacementGesture | null>(null)
  const plane = useMemo(() => new Plane(), [])
  const worldOrigin = useMemo(() => new Vector3(), [])
  const worldNormalPoint = useMemo(() => new Vector3(), [])
  const intersection = useMemo(() => new Vector3(), [])
  const height =
    anchor.width *
    (panelSpec.referenceHeightInches / panelSpec.referenceWidthInches)

  function panelPointFromEvent(
    event: ThreeEvent<PointerEvent>,
  ): PlacementPanelPoint | null {
    const anchorGroup = anchorRef.current
    if (!anchorGroup) return null

    anchorGroup.updateWorldMatrix(true, false)
    anchorGroup.localToWorld(worldOrigin.set(0, 0, 0))
    anchorGroup.localToWorld(worldNormalPoint.set(0, 0, 1))
    plane.setFromNormalAndCoplanarPoint(
      worldNormalPoint.sub(worldOrigin).normalize(),
      worldOrigin,
    )
    if (!event.ray.intersectPlane(plane, intersection)) return null
    anchorGroup.worldToLocal(intersection)
    return {
      x: MathUtils.clamp(intersection.x / anchor.width + 0.5, 0, 1),
      y: MathUtils.clamp(0.5 - intersection.y / height, 0, 1),
    }
  }

  function startGesture(
    event: ThreeEvent<PointerEvent>,
    placement: Placement,
    mode: PlacementGesture['mode'],
  ) {
    if (!layer.interactive || !layer.onUpdate) return
    const start = panelPointFromEvent(event)
    if (!start) return
    event.stopPropagation()
    const pointerTarget = event.target as
      | (EventTarget & {
          setPointerCapture?: (pointerId: number) => void
        })
      | null
    pointerTarget?.setPointerCapture?.(event.pointerId)
    layer.onSelect?.(placement.id)
    gestureRef.current = {
      historyRecorded: false,
      mode,
      placement,
      pointerId: event.pointerId,
      start,
    }
  }

  function moveGesture(event: ThreeEvent<PointerEvent>) {
    const gesture = gestureRef.current
    if (!gesture || gesture.pointerId !== event.pointerId || !layer.onUpdate) {
      return
    }
    const current = panelPointFromEvent(event)
    if (!current) return
    event.stopPropagation()
    let update =
      gesture.mode === 'move'
        ? movePlacementFromPanelPoints(
            gesture.placement,
            gesture.start,
            current,
          )
        : gesture.mode === 'resize'
          ? resizePlacementFromPanelPoints(
              gesture.placement,
              gesture.start,
              current,
            )
          : rotatePlacementFromPanelPoints(
              gesture.placement,
              gesture.start,
              current,
            )
    if (
      gesture.mode === 'rotate' &&
      event.nativeEvent.shiftKey &&
      update.rotationDegrees !== undefined
    ) {
      update = {
        ...update,
        rotationDegrees: normalizeRotationDegrees(
          Math.round(update.rotationDegrees / 15) * 15,
        ),
      }
    }
    layer.onUpdate(gesture.placement.id, update, !gesture.historyRecorded)
    gesture.historyRecorded = true
  }

  function endGesture(event: ThreeEvent<PointerEvent>) {
    const gesture = gestureRef.current
    if (!gesture || gesture.pointerId !== event.pointerId) return
    event.stopPropagation()
    const pointerTarget = event.target as
      | (EventTarget & {
          releasePointerCapture?: (pointerId: number) => void
        })
      | null
    pointerTarget?.releasePointerCapture?.(event.pointerId)
    gestureRef.current = null
  }

  return (
    <group
      ref={anchorRef}
      position={[...anchor.position]}
      rotation={[...anchor.rotation]}
    >
      {layer.interactive ? (
        <mesh
          position={[0, 0, 0.001]}
          onPointerDown={(event) => {
            event.stopPropagation()
            layer.onSelect?.(null)
          }}
        >
          <planeGeometry args={[anchor.width, height]} />
          <meshBasicMaterial
            color="#2b59c8"
            transparent
            opacity={0.035}
            depthWrite={false}
            side={FrontSide}
          />
        </mesh>
      ) : null}
      {layer.placements.map((placement) => (
        <VehiclePlacementMark
          key={placement.id}
          placement={placement}
          panelWidth={anchor.width}
          panelHeight={height}
          interactive={Boolean(layer.interactive)}
          selected={placement.id === layer.selectedId}
          onPointerDown={startGesture}
          onPointerMove={moveGesture}
          onPointerUp={endGesture}
        />
      ))}
    </group>
  )
}

type PlacementGesture = {
  readonly pointerId: number
  readonly placement: Placement
  readonly mode: 'move' | 'resize' | 'rotate'
  readonly start: PlacementPanelPoint
  historyRecorded: boolean
}

type VehiclePlacementMarkProps = {
  readonly placement: Placement
  readonly panelWidth: number
  readonly panelHeight: number
  readonly interactive: boolean
  readonly selected: boolean
  readonly onPointerDown: (
    event: ThreeEvent<PointerEvent>,
    placement: Placement,
    mode: PlacementGesture['mode'],
  ) => void
  readonly onPointerMove: (event: ThreeEvent<PointerEvent>) => void
  readonly onPointerUp: (event: ThreeEvent<PointerEvent>) => void
}

function VehiclePlacementMark({
  placement,
  panelWidth,
  panelHeight,
  interactive,
  selected,
  onPointerDown,
  onPointerMove,
  onPointerUp,
}: VehiclePlacementMarkProps) {
  const { aspectRatio: artworkAspectRatio, texture } =
    usePlacementTexture(placement)
  const width = placement.width * panelWidth
  const height = placement.height * panelHeight
  const blockAspectRatio = width / height
  const artworkWidth =
    placement.kind === 'image' && artworkAspectRatio
      ? artworkAspectRatio > blockAspectRatio
        ? width
        : height * artworkAspectRatio
      : width
  const artworkHeight =
    placement.kind === 'image' && artworkAspectRatio
      ? artworkAspectRatio > blockAspectRatio
        ? width / artworkAspectRatio
        : height
      : height
  const handleSize = MathUtils.clamp(
    Math.min(width, height) * 0.16,
    0.035,
    0.07,
  )
  const rotation = -MathUtils.degToRad(placement.rotationDegrees)

  return (
    <group
      position={[
        (placement.x - 0.5) * panelWidth,
        (0.5 - placement.y) * panelHeight,
        0.0025,
      ]}
      rotation={[0, 0, rotation]}
    >
      <mesh
        visible={Boolean(texture)}
        renderOrder={4}
        onPointerDown={
          interactive
            ? (event) => onPointerDown(event, placement, 'move')
            : undefined
        }
        onPointerMove={interactive ? onPointerMove : undefined}
        onPointerUp={interactive ? onPointerUp : undefined}
        onPointerCancel={interactive ? onPointerUp : undefined}
      >
        <planeGeometry args={[artworkWidth, artworkHeight]} />
        <meshBasicMaterial
          map={texture ?? undefined}
          color="#ffffff"
          transparent
          alphaTest={0.01}
          depthTest
          depthWrite={false}
          polygonOffset
          polygonOffsetFactor={-2}
          side={FrontSide}
          toneMapped={false}
        />
      </mesh>

      {interactive && selected ? (
        <>
          <mesh position={[0, 0, 0.004]} renderOrder={5}>
            <planeGeometry args={[width * 1.015, height * 1.025]} />
            <meshBasicMaterial
              color="#1d55d5"
              wireframe
              depthTest={false}
              depthWrite={false}
              toneMapped={false}
            />
          </mesh>
          <mesh
            position={[width / 2, -height / 2, 0.018]}
            renderOrder={6}
            onPointerDown={(event) => onPointerDown(event, placement, 'resize')}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
          >
            <planeGeometry args={[handleSize, handleSize]} />
            <meshBasicMaterial
              color="#ffffff"
              depthTest={false}
              depthWrite={false}
              toneMapped={false}
            />
          </mesh>
          <mesh
            position={[0, height / 2 + handleSize * 1.7, 0.018]}
            renderOrder={6}
            onPointerDown={(event) => onPointerDown(event, placement, 'rotate')}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
          >
            <circleGeometry args={[handleSize * 0.58, 24]} />
            <meshBasicMaterial
              color="#1d55d5"
              depthTest={false}
              depthWrite={false}
              toneMapped={false}
            />
          </mesh>
        </>
      ) : null}
    </group>
  )
}

type PlacementTextureState = {
  readonly texture: Texture | null
  readonly aspectRatio: number | null
  readonly sourceKey: string | null
}

const emptyPlacementTexture: PlacementTextureState = {
  texture: null,
  aspectRatio: null,
  sourceKey: null,
}

function usePlacementTexture(placement: Placement): PlacementTextureState {
  const sourceKey = `${placement.kind}:${placement.content}`
  const [textureState, setTextureState] = useState<PlacementTextureState>(
    emptyPlacementTexture,
  )

  useEffect(() => {
    let cancelled = false
    let ownedTexture: Texture | null = null

    function publishCanvas(canvas: HTMLCanvasElement, aspectRatio: number) {
      if (cancelled) return
      ownedTexture = new CanvasTexture(canvas)
      ownedTexture.colorSpace = SRGBColorSpace
      ownedTexture.minFilter = LinearMipmapLinearFilter
      ownedTexture.magFilter = LinearFilter
      ownedTexture.generateMipmaps = true
      ownedTexture.needsUpdate = true
      setTextureState({ texture: ownedTexture, aspectRatio, sourceKey })
    }

    if (placement.kind === 'text') {
      const canvas = document.createElement('canvas')
      canvas.width = 1024
      canvas.height = 512
      const context = canvas.getContext('2d')
      if (!context) return
      context.fillStyle = '#c51f30'
      context.fillRect(0, 0, canvas.width, canvas.height)
      context.fillStyle = '#ffffff'
      context.textAlign = 'center'
      context.textBaseline = 'middle'
      let fontSize = 180
      do {
        context.font = `700 ${fontSize}px Arial, sans-serif`
        fontSize -= 8
      } while (
        fontSize > 48 &&
        context.measureText(placement.content).width > canvas.width * 0.86
      )
      context.fillText(placement.content, canvas.width / 2, canvas.height / 2)
      publishCanvas(canvas, canvas.width / canvas.height)
    } else {
      const image = new Image()
      image.decoding = 'async'
      image.onload = () => {
        if (cancelled || image.naturalWidth < 1 || image.naturalHeight < 1) {
          return
        }
        const aspectRatio = image.naturalWidth / image.naturalHeight
        const canvas = document.createElement('canvas')
        if (aspectRatio >= 1) {
          canvas.width = 1024
          canvas.height = Math.max(1, Math.round(1024 / aspectRatio))
        } else {
          canvas.width = Math.max(1, Math.round(1024 * aspectRatio))
          canvas.height = 1024
        }
        const context = canvas.getContext('2d')
        if (!context) return
        context.clearRect(0, 0, canvas.width, canvas.height)
        context.drawImage(image, 0, 0, canvas.width, canvas.height)
        publishCanvas(canvas, aspectRatio)
      }
      image.onerror = () => {
        if (!cancelled) setTextureState(emptyPlacementTexture)
      }
      image.src = placement.content
    }

    return () => {
      cancelled = true
      ownedTexture?.dispose()
    }
  }, [placement.content, placement.kind, sourceKey])

  return textureState.sourceKey === sourceKey
    ? textureState
    : emptyPlacementTexture
}

function SceneLoading() {
  return (
    <Html center>
      <div className="scene-loading" role="status">
        Preparing the vehicle
      </div>
    </Html>
  )
}

function CameraSetup() {
  const { camera } = useThree()
  useEffect(() => {
    camera.lookAt(0.2, 0.72, 0)
  }, [camera])
  return null
}

function ControlledBoundsFit({ fitToken }: { fitToken: string }) {
  const bounds = useBounds()
  const lastAppliedToken = useRef<string | null>(null)
  const resizeFrame = useRef<number | null>(null)
  const [viewportRevision, setViewportRevision] = useState(0)

  useEffect(() => {
    const handleViewportResize = () => {
      if (resizeFrame.current !== null) {
        cancelAnimationFrame(resizeFrame.current)
      }
      resizeFrame.current = requestAnimationFrame(() => {
        resizeFrame.current = null
        setViewportRevision((revision) => revision + 1)
      })
    }

    window.addEventListener('resize', handleViewportResize)
    window.visualViewport?.addEventListener('resize', handleViewportResize)
    return () => {
      window.removeEventListener('resize', handleViewportResize)
      window.visualViewport?.removeEventListener('resize', handleViewportResize)
      if (resizeFrame.current !== null) {
        cancelAnimationFrame(resizeFrame.current)
      }
    }
  }, [])

  useLayoutEffect(() => {
    const nextToken = `${fitToken}:${viewportRevision}`
    if (lastAppliedToken.current === nextToken) return
    lastAppliedToken.current = nextToken
    bounds.refresh().fit()
  }, [bounds, fitToken, viewportRevision])

  return null
}

function VehicleScene({
  reducedMotion,
  vehicleView,
  presentation = 'campaign',
  previewSurface = 'driver-side',
  orbitEnabled = false,
  placementLayers = [],
}: VehicleStageProps) {
  return (
    <>
      <CameraSetup />
      <color attach="background" args={[studioWhite]} />
      <fog attach="fog" args={[studioWhite, 9, 24]} />
      <Environment background={false} resolution={256} frames={1}>
        <Lightformer
          color="#ffffff"
          intensity={2.2}
          position={[5, 5, 6]}
          scale={[8, 3]}
          target={[0, 0.8, 0]}
        />
        <Lightformer
          color="#bcd1f8"
          intensity={1.25}
          position={[-5, 2, -4]}
          scale={[4, 2]}
          target={[0, 0.8, 0]}
        />
        <Lightformer
          color="#f4f8ff"
          intensity={2.4}
          position={[-3.5, 4.5, 4]}
          scale={[1.1, 7]}
          target={[0, 0.9, 0]}
        />
        <Lightformer
          color="#233247"
          intensity={1.1}
          position={[4.5, 2.5, -4]}
          scale={[5, 1.2]}
          target={[0, 0.8, 0]}
        />
        <Lightformer
          form="ring"
          color="#ffffff"
          intensity={0.7}
          position={[0, 5, 0]}
          scale={5}
          target={[0, 0, 0]}
        />
      </Environment>
      <hemisphereLight args={['#ffffff', '#c7d0dc', 1]} />
      <ambientLight intensity={0.35} />
      <directionalLight
        castShadow
        position={[4, 7, 6]}
        intensity={1.6}
        color="#ffffff"
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-near={0.1}
        shadow-camera-far={20}
        shadow-camera-left={-5}
        shadow-camera-right={5}
        shadow-camera-top={5}
        shadow-camera-bottom={-5}
        shadow-bias={-0.00025}
      />
      <directionalLight
        position={[-5, 3, -4]}
        intensity={0.75}
        color="#bcd1f8"
      />
      <spotLight
        position={[0, 6, 0]}
        angle={0.7}
        intensity={0.65}
        penumbra={0.8}
      />

      <Suspense fallback={<SceneLoading />}>
        <Bounds
          key={`${vehicleView}-${presentation}-${previewSurface}`}
          margin={presentation === 'placement' ? 0.82 : 0.9}
          maxDuration={0}
        >
          <ControlledBoundsFit
            fitToken={`${vehicleView}:${presentation}:${previewSurface}`}
          />
          <ModelX
            vehicleView={vehicleView}
            presentation={presentation}
            previewSurface={previewSurface}
            placementLayers={placementLayers}
          />
        </Bounds>
        <mesh
          position={[0, -0.006, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          receiveShadow
        >
          <planeGeometry args={[200, 200]} />
          <shadowMaterial
            color="#59616d"
            opacity={0.16}
            transparent
            depthWrite={false}
          />
        </mesh>
      </Suspense>

      <OrbitControls
        makeDefault
        enabled
        enableRotate={presentation === 'campaign' || orbitEnabled}
        enableZoom
        enableDamping={!reducedMotion}
        dampingFactor={0.055}
        minDistance={2.2}
        maxDistance={11}
        minPolarAngle={MathUtils.degToRad(60)}
        maxPolarAngle={MathUtils.degToRad(88)}
        target={[0.2, 0.7, 0]}
        enablePan={false}
      />
    </>
  )
}

export function VehicleStage({
  presentation = 'campaign',
  previewSurface = 'driver-side',
  ...props
}: VehicleStageProps) {
  const fallback = (
    <div
      className="static-vehicle-fallback"
      role="img"
      aria-label="Stylized side view of the project vehicle"
    >
      <span>
        Interactive vehicle unavailable. View the project status and model
        credits below.
      </span>
    </div>
  )

  return (
    <div
      className="vehicle-stage"
      aria-label={
        presentation === 'placement'
          ? 'Interactive Model X placement preview'
          : 'Interactive Model X viewer'
      }
    >
      <SceneErrorBoundary fallback={fallback}>
        <Canvas
          shadows
          dpr={[1, 1.75]}
          frameloop="demand"
          camera={{ position: [4.7, 2.35, 6.3], fov: 30, near: 0.1, far: 100 }}
          fallback={fallback}
          gl={{
            antialias: true,
            alpha: false,
            outputColorSpace: SRGBColorSpace,
            toneMapping: ACESFilmicToneMapping,
            toneMappingExposure: 0.96,
          }}
        >
          <VehicleScene
            {...props}
            presentation={presentation}
            previewSurface={previewSurface}
          />
        </Canvas>
      </SceneErrorBoundary>
    </div>
  )
}
