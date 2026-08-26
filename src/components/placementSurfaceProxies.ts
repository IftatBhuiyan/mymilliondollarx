import type { ProvisionalPanelId } from '../domain/placement'

export type SurfaceVector2 = readonly [number, number]
export type SurfaceVector3 = readonly [number, number, number]

export type SurfacePointInput =
  SurfaceVector3 | Readonly<{ x: number; y: number; z: number }>

export type ClosedModelSurfaceProxyKind = 'planar' | 'segmented'

/**
 * Static geometry sampled from the closed Model X GLB in its raw model space.
 * `uvs` use the placement-domain convention: (0, 0) is panel top-left and
 * (1, 1) is panel bottom-right.
 */
export interface ClosedModelSurfaceProxy {
  readonly panel: ProvisionalPanelId
  readonly revision: typeof CLOSED_MODEL_SURFACE_PROXY_REVISION
  readonly kind: ClosedModelSurfaceProxyKind
  readonly columns: number
  readonly rows: number
  readonly width: number
  readonly height: number
  readonly center: SurfaceVector3
  readonly panelRightAxis: SurfaceVector3
  readonly panelUpAxis: SurfaceVector3
  readonly depthAxis: SurfaceVector3
  readonly outwardAxis: SurfaceVector3
  /** XYZ triplets. Invalid, unreferenced grid nodes contain zeroes. */
  readonly positions: Float32Array
  /** XYZ triplets, accumulated from the retained proxy triangles. */
  readonly normals: Float32Array
  /** UV pairs for every grid node, including clipped nodes. */
  readonly uvs: Float32Array
  /** Triangle indices ready for a Three.js BufferGeometry index. */
  readonly indices: Uint16Array
  /** One when the offline raycast found the requested painted surface. */
  readonly validNodes: Uint8Array
  /** Per-cell bit mask: bit 0 is top-left; bit 1 is bottom-right. */
  readonly cellTriangleMasks: Uint8Array
  readonly validNodeCount: number
  readonly invalidNodeCount: number
  readonly triangleCount: number
  readonly validCellCount: number
  readonly invalidCellCount: number
}

export interface ClosedModelSurfaceSample {
  readonly panel: ProvisionalPanelId
  readonly uv: SurfaceVector2
  readonly position: SurfaceVector3
  readonly normal: SurfaceVector3
  readonly cell: readonly [column: number, row: number]
  readonly triangle: 0 | 1
}

export const CLOSED_MODEL_SURFACE_PROXY_REVISION =
  'closed-model-x-surface-proxy-v1-09a2c47e' as const

export const CLOSED_MODEL_SURFACE_PROXY_ANCHOR_REVISION =
  'closed-model-x-placement-anchors-v1' as const

export const CLOSED_MODEL_SURFACE_PROXY_PROVENANCE = {
  revision: CLOSED_MODEL_SURFACE_PROXY_REVISION,
  anchorRevision: CLOSED_MODEL_SURFACE_PROXY_ANCHOR_REVISION,
  modelPath: '/models/model-x-closed.glb',
  modelByteLength: 6_897_912,
  modelSha256:
    '09a2c47e2f281eb37e19242caa99fa1d861cc66f18fb27231c47d5b8286671f6',
  generatedOn: '2026-08-14',
  coordinateSpace:
    'Raw glTF model space before VehicleStage centering and normalization',
  units: 'Model units (approximately meters)',
  sourceMaterial: 'Color_M08',
  generator:
    'Offline GLTFLoader + MeshoptDecoder raycasts against the closed-model painted body mesh',
  clipping:
    'Triangles crossing a missing ray hit or the panel-specific depth discontinuity threshold are omitted',
} as const

type SurfaceDepthDefinition = {
  readonly panel: ProvisionalPanelId
  readonly kind: ClosedModelSurfaceProxyKind
  readonly width: number
  readonly height: number
  readonly center: SurfaceVector3
  readonly panelRightAxis: SurfaceVector3
  readonly panelUpAxis: SurfaceVector3
  readonly depthAxis: SurfaceVector3
  readonly outwardAxis: SurfaceVector3
  readonly maxTriangleDepthDelta: number
  readonly depthRows: readonly (readonly (number | null)[])[]
}

const planarDefinitions = {
  'driver-front-door': planarSideDefinition(
    'driver-front-door',
    0.966,
    0.79,
    0.47,
    0.94,
    31 / 43,
  ),
  'driver-rear-door': planarSideDefinition(
    'driver-rear-door',
    0.9615,
    0.8,
    -0.48,
    0.82,
    31 / 38,
  ),
  'passenger-front-door': planarSideDefinition(
    'passenger-front-door',
    -0.966,
    0.79,
    0.47,
    0.94,
    31 / 43,
  ),
  'passenger-rear-door': planarSideDefinition(
    'passenger-rear-door',
    -0.9615,
    0.8,
    -0.48,
    0.82,
    31 / 38,
  ),
} as const satisfies Partial<Record<ProvisionalPanelId, SurfaceDepthDefinition>>

export function getClosedModelSurfaceProxy(
  panel: ProvisionalPanelId,
): ClosedModelSurfaceProxy {
  return CLOSED_MODEL_SURFACE_PROXIES[panel]
}

/**
 * Projects a raw-model point into the panel's normalized planning space. The
 * result is intentionally not clamped so callers can detect an out-of-panel
 * pointer before attempting a surface sample.
 */
export function projectRawPointToClosedModelPanelUv(
  panel: ProvisionalPanelId,
  point: SurfacePointInput,
): SurfaceVector2 {
  const proxy = getClosedModelSurfaceProxy(panel)
  const [x, y, z] = pointComponents(point)
  const delta: SurfaceVector3 = [
    x - proxy.center[0],
    y - proxy.center[1],
    z - proxy.center[2],
  ]
  return [
    0.5 + dot(delta, proxy.panelRightAxis) / proxy.width,
    0.5 - dot(delta, proxy.panelUpAxis) / proxy.height,
  ]
}

/**
 * Barycentrically samples the retained proxy triangle at a normalized panel
 * UV. Returns null for clipped gaps and triangles rejected at a body seam.
 */
export function sampleClosedModelSurface(
  panel: ProvisionalPanelId,
  u: number,
  v: number,
  normalOffset = 0,
): ClosedModelSurfaceSample | null {
  if (
    !Number.isFinite(u) ||
    !Number.isFinite(v) ||
    !Number.isFinite(normalOffset) ||
    u < 0 ||
    u > 1 ||
    v < 0 ||
    v > 1
  ) {
    return null
  }

  const proxy = getClosedModelSurfaceProxy(panel)
  const scaledU = u * (proxy.columns - 1)
  const scaledV = v * (proxy.rows - 1)
  const cellColumns = gridCellCandidates(scaledU, proxy.columns - 2)
  const cellRows = gridCellCandidates(scaledV, proxy.rows - 2)
  for (const cellRow of cellRows) {
    for (const cellColumn of cellColumns) {
      const sample = sampleProxyCell(
        proxy,
        panel,
        u,
        v,
        scaledU,
        scaledV,
        cellColumn,
        cellRow,
        normalOffset,
      )
      if (sample) return sample
    }
  }
  return null
}

function sampleProxyCell(
  proxy: ClosedModelSurfaceProxy,
  panel: ProvisionalPanelId,
  u: number,
  v: number,
  scaledU: number,
  scaledV: number,
  cellColumn: number,
  cellRow: number,
  normalOffset: number,
): ClosedModelSurfaceSample | null {
  const localU = scaledU - cellColumn
  const localV = scaledV - cellRow
  const cellIndex = cellRow * (proxy.columns - 1) + cellColumn
  const mask = proxy.cellTriangleMasks[cellIndex]
  const onDiagonal = Math.abs(localU + localV - 1) <= 1e-10
  let triangle: 0 | 1 = localU + localV <= 1 ? 0 : 1
  if ((mask & (1 << triangle)) === 0) {
    const otherTriangle: 0 | 1 = triangle === 0 ? 1 : 0
    if (!onDiagonal || (mask & (1 << otherTriangle)) === 0) return null
    triangle = otherTriangle
  }

  const topLeft = cellRow * proxy.columns + cellColumn
  const topRight = topLeft + 1
  const bottomLeft = topLeft + proxy.columns
  const bottomRight = bottomLeft + 1
  const vertexIndices: readonly [number, number, number] =
    triangle === 0
      ? [topLeft, topRight, bottomLeft]
      : [bottomRight, bottomLeft, topRight]
  const weights: readonly [number, number, number] =
    triangle === 0
      ? [1 - localU - localV, localU, localV]
      : [localU + localV - 1, 1 - localU, 1 - localV]
  const position = interpolateTriplet(proxy.positions, vertexIndices, weights)
  const normal = normalize(
    interpolateTriplet(proxy.normals, vertexIndices, weights),
    proxy.outwardAxis,
  )

  return {
    panel,
    uv: [u, v],
    position: [
      position[0] + normal[0] * normalOffset,
      position[1] + normal[1] * normalOffset,
      position[2] + normal[2] * normalOffset,
    ],
    normal,
    cell: [cellColumn, cellRow],
    triangle,
  }
}

function gridCellCandidates(
  scaledCoordinate: number,
  maximumCellIndex: number,
): readonly number[] {
  const primary = Math.min(Math.floor(scaledCoordinate), maximumCellIndex)
  const candidates = [primary]
  const rounded = Math.round(scaledCoordinate)
  if (Math.abs(scaledCoordinate - rounded) <= 1e-10) {
    const preceding = rounded - 1
    if (
      preceding >= 0 &&
      preceding <= maximumCellIndex &&
      preceding !== primary
    ) {
      candidates.push(preceding)
    }
  }
  return candidates
}

export function closedModelSurfaceUvIsRenderable(
  panel: ProvisionalPanelId,
  u: number,
  v: number,
): boolean {
  return sampleClosedModelSurface(panel, u, v) !== null
}

function buildSurfaceProxy(
  definition: SurfaceDepthDefinition,
): ClosedModelSurfaceProxy {
  const rows = definition.depthRows.length
  const columns = definition.depthRows[0]?.length ?? 0
  if (rows < 2 || columns < 2) {
    throw new Error(
      `${definition.panel} surface proxy needs at least a 2 x 2 grid.`,
    )
  }
  if (definition.depthRows.some((row) => row.length !== columns)) {
    throw new Error(
      `${definition.panel} surface proxy has a ragged depth grid.`,
    )
  }

  const nodeCount = columns * rows
  if (nodeCount > 65_535) {
    throw new Error(`${definition.panel} surface proxy exceeds Uint16 indices.`)
  }

  const positions = new Float32Array(nodeCount * 3)
  const normals = new Float32Array(nodeCount * 3)
  const uvs = new Float32Array(nodeCount * 2)
  const validNodes = new Uint8Array(nodeCount)
  const depthValues = new Float64Array(nodeCount)
  depthValues.fill(Number.NaN)
  let validNodeCount = 0

  for (let row = 0; row < rows; row += 1) {
    const v = row / (rows - 1)
    for (let column = 0; column < columns; column += 1) {
      const u = column / (columns - 1)
      const nodeIndex = row * columns + column
      const depth = definition.depthRows[row][column]
      uvs[nodeIndex * 2] = u
      uvs[nodeIndex * 2 + 1] = v
      if (depth === null || !Number.isFinite(depth)) continue

      validNodes[nodeIndex] = 1
      depthValues[nodeIndex] = depth
      validNodeCount += 1
      const panelX = (u - 0.5) * definition.width
      const panelY = (0.5 - v) * definition.height
      positions[nodeIndex * 3] =
        definition.center[0] +
        definition.panelRightAxis[0] * panelX +
        definition.panelUpAxis[0] * panelY +
        definition.depthAxis[0] * depth
      positions[nodeIndex * 3 + 1] =
        definition.center[1] +
        definition.panelRightAxis[1] * panelX +
        definition.panelUpAxis[1] * panelY +
        definition.depthAxis[1] * depth
      positions[nodeIndex * 3 + 2] =
        definition.center[2] +
        definition.panelRightAxis[2] * panelX +
        definition.panelUpAxis[2] * panelY +
        definition.depthAxis[2] * depth
    }
  }

  const indices: number[] = []
  const cellTriangleMasks = new Uint8Array((columns - 1) * (rows - 1))
  let validCellCount = 0

  function retainTriangle(a: number, b: number, c: number): boolean {
    const depths = [depthValues[a], depthValues[b], depthValues[c]]
    if (depths.some((depth) => !Number.isFinite(depth))) return false
    if (
      Math.max(...depths) - Math.min(...depths) >
      definition.maxTriangleDepthDelta
    ) {
      return false
    }

    const ab = subtractPosition(positions, b, a)
    const ac = subtractPosition(positions, c, a)
    let faceNormal = cross(ab, ac)
    if (dot(faceNormal, faceNormal) <= 1e-18) return false
    if (dot(faceNormal, definition.outwardAxis) < 0) {
      ;[b, c] = [c, b]
      faceNormal = scale(faceNormal, -1)
    }
    indices.push(a, b, c)
    addNormal(normals, a, faceNormal)
    addNormal(normals, b, faceNormal)
    addNormal(normals, c, faceNormal)
    return true
  }

  for (let row = 0; row < rows - 1; row += 1) {
    for (let column = 0; column < columns - 1; column += 1) {
      const topLeft = row * columns + column
      const topRight = topLeft + 1
      const bottomLeft = topLeft + columns
      const bottomRight = bottomLeft + 1
      const cellIndex = row * (columns - 1) + column
      let mask = 0
      if (retainTriangle(topLeft, topRight, bottomLeft)) mask |= 1
      if (retainTriangle(bottomRight, bottomLeft, topRight)) mask |= 2
      cellTriangleMasks[cellIndex] = mask
      if (mask !== 0) validCellCount += 1
    }
  }

  for (let nodeIndex = 0; nodeIndex < nodeCount; nodeIndex += 1) {
    if (!validNodes[nodeIndex]) continue
    const normal = normalize(
      [
        normals[nodeIndex * 3],
        normals[nodeIndex * 3 + 1],
        normals[nodeIndex * 3 + 2],
      ],
      definition.outwardAxis,
    )
    normals[nodeIndex * 3] = normal[0]
    normals[nodeIndex * 3 + 1] = normal[1]
    normals[nodeIndex * 3 + 2] = normal[2]
  }

  const cellCount = (columns - 1) * (rows - 1)
  return {
    panel: definition.panel,
    revision: CLOSED_MODEL_SURFACE_PROXY_REVISION,
    kind: definition.kind,
    columns,
    rows,
    width: definition.width,
    height: definition.height,
    center: definition.center,
    panelRightAxis: definition.panelRightAxis,
    panelUpAxis: definition.panelUpAxis,
    depthAxis: definition.depthAxis,
    outwardAxis: definition.outwardAxis,
    positions,
    normals,
    uvs,
    indices: new Uint16Array(indices),
    validNodes,
    cellTriangleMasks,
    validNodeCount,
    invalidNodeCount: nodeCount - validNodeCount,
    triangleCount: indices.length / 3,
    validCellCount,
    invalidCellCount: cellCount - validCellCount,
  }
}

function pointComponents(point: SurfacePointInput): SurfaceVector3 {
  return 'x' in point ? [point.x, point.y, point.z] : point
}

function subtractPosition(
  positions: Float32Array,
  leftIndex: number,
  rightIndex: number,
): SurfaceVector3 {
  return [
    positions[leftIndex * 3] - positions[rightIndex * 3],
    positions[leftIndex * 3 + 1] - positions[rightIndex * 3 + 1],
    positions[leftIndex * 3 + 2] - positions[rightIndex * 3 + 2],
  ]
}

function interpolateTriplet(
  values: Float32Array,
  indices: readonly [number, number, number],
  weights: readonly [number, number, number],
): SurfaceVector3 {
  return [
    values[indices[0] * 3] * weights[0] +
      values[indices[1] * 3] * weights[1] +
      values[indices[2] * 3] * weights[2],
    values[indices[0] * 3 + 1] * weights[0] +
      values[indices[1] * 3 + 1] * weights[1] +
      values[indices[2] * 3 + 1] * weights[2],
    values[indices[0] * 3 + 2] * weights[0] +
      values[indices[1] * 3 + 2] * weights[1] +
      values[indices[2] * 3 + 2] * weights[2],
  ]
}

function addNormal(
  normals: Float32Array,
  index: number,
  normal: SurfaceVector3,
) {
  normals[index * 3] += normal[0]
  normals[index * 3 + 1] += normal[1]
  normals[index * 3 + 2] += normal[2]
}

function cross(a: SurfaceVector3, b: SurfaceVector3): SurfaceVector3 {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ]
}

function dot(a: SurfaceVector3, b: SurfaceVector3): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
}

function scale(vector: SurfaceVector3, scalar: number): SurfaceVector3 {
  return [vector[0] * scalar, vector[1] * scalar, vector[2] * scalar]
}

function normalize(
  vector: SurfaceVector3,
  fallback: SurfaceVector3,
): SurfaceVector3 {
  const length = Math.sqrt(dot(vector, vector))
  if (length <= 1e-12) return fallback
  return scale(vector, 1 / length)
}

function planarSideDefinition(
  panel: ProvisionalPanelId,
  x: number,
  y: number,
  z: number,
  width: number,
  heightRatio: number,
): SurfaceDepthDefinition {
  const driverSide = x > 0
  return {
    panel,
    kind: 'planar',
    width,
    height: width * heightRatio,
    center: [0, y, z],
    panelRightAxis: [0, 0, driverSide ? -1 : 1],
    panelUpAxis: [0, 1, 0],
    depthAxis: [1, 0, 0],
    outwardAxis: [driverSide ? 1 : -1, 0, 0],
    maxTriangleDepthDelta: Number.POSITIVE_INFINITY,
    depthRows: [
      [x, x],
      [x, x],
    ],
  }
}

const segmentedDefinitions = {
  'driver-front-fender': {
    panel: 'driver-front-fender',
    kind: 'segmented',
    width: 0.56,
    height: 0.56 * (18 / 27),
    center: [0, 0.86, 1.32],
    panelRightAxis: [0, 0, -1],
    panelUpAxis: [0, 1, 0],
    depthAxis: [1, 0, 0],
    outwardAxis: [1, 0, 0],
    maxTriangleDepthDelta: 0.07,
    depthRows: [
      [
        null,
        null,
        null,
        null,
        null,
        null,
        0.860496,
        0.864436,
        0.866673,
        0.869136,
        0.873441,
        0.877243,
        0.881075,
      ],
      [
        0.861065, 0.868272, 0.873949, 0.879626, 0.885302, 0.889339, 0.892743,
        0.895842, 0.898398, 0.900303, 0.901883, 0.903353, 0.90469,
      ],
      [
        0.907993, 0.909248, 0.909093, 0.912801, 0.916519, 0.917877, 0.919627,
        0.920478, 0.921726, 0.92313, 0.92451, 0.925791, 0.927072,
      ],
      [
        0.952664, 0.953825, 0.953482, 0.953247, 0.945568, 0.943533, 0.944254,
        0.942689, 0.943151, 0.942982, 0.944362, 0.944777, 0.938954,
      ],
      [
        0.985056, 0.985782, 0.986207, 0.985976, 0.981522, 0.971917, 0.969178,
        0.962812, 0.956277, 0.958233, 0.951812, 0.951883, 0.951738,
      ],
      [
        1.000921, 1.001655, 1.001274, 0.999529, 0.98977, 0.991166, 0.985335,
        0.977877, 0.970432, 0.965316, 0.962201, 0.9615, 0.960142,
      ],
      [
        null,
        null,
        null,
        null,
        1.007188,
        1.005683,
        0.996716,
        0.989082,
        0.984896,
        0.97617,
        0.969621,
        0.969904,
        0.968603,
      ],
      [
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        1.000252,
        0.990432,
        0.984054,
        0.976105,
        0.974041,
        0.973055,
      ],
      [
        0.983316,
        0.978867,
        0.984192,
        0.9934,
        null,
        null,
        null,
        null,
        0.998116,
        0.988852,
        0.982242,
        0.973143,
        0.971203,
      ],
    ],
  },
  'passenger-front-fender': {
    panel: 'passenger-front-fender',
    kind: 'segmented',
    width: 0.56,
    height: 0.56 * (18 / 27),
    center: [0, 0.86, 1.32],
    panelRightAxis: [0, 0, 1],
    panelUpAxis: [0, 1, 0],
    depthAxis: [1, 0, 0],
    outwardAxis: [-1, 0, 0],
    maxTriangleDepthDelta: 0.07,
    depthRows: [
      [
        -0.881201,
        -0.877369,
        -0.873518,
        -0.869209,
        -0.866706,
        -0.864442,
        -0.860584,
        null,
        null,
        null,
        null,
        null,
        null,
      ],
      [
        -0.904725, -0.903426, -0.901987, -0.900425, -0.89852, -0.895969,
        -0.892865, -0.889461, -0.885424, -0.879748, -0.874071, -0.868395,
        -0.861128,
      ],
      [
        -0.927188, -0.925869, -0.92455, -0.923151, -0.92175, -0.920542,
        -0.919747, -0.91794, -0.916526, -0.912829, -0.90915, -0.909312,
        -0.908078,
      ],
      [
        -0.939021, -0.944897, -0.944482, -0.943091, -0.943169, -0.942725,
        -0.944362, -0.943611, -0.945613, -0.953309, -0.953538, -0.953879,
        -0.952717,
      ],
      [
        -0.951855, -0.951953, -0.95182, -0.958355, -0.956355, -0.962925,
        -0.969276, -0.972023, -0.981547, -0.985984, -0.986207, -0.985782,
        -0.985056,
      ],
      [
        -0.960214, -0.961605, -0.962294, -0.96535, -0.970471, -0.977939,
        -0.985429, -0.991201, -0.98977, -0.999651, -1.001396, -1.001777,
        -1.001015,
      ],
      [
        -0.96863,
        -0.969964,
        -0.969738,
        -0.976234,
        -0.984914,
        -0.989114,
        -0.996765,
        -1.005804,
        -1.00731,
        null,
        null,
        null,
        null,
      ],
      [
        -0.973055,
        -0.97412,
        -0.976227,
        -0.984119,
        -0.990462,
        -1.000368,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
      ],
      [
        -0.971203,
        -0.973229,
        -0.982359,
        -0.988949,
        -0.998238,
        null,
        null,
        null,
        null,
        -0.993888,
        -0.98468,
        -0.979355,
        -0.983804,
      ],
    ],
  },
  'driver-rear-quarter': {
    panel: 'driver-rear-quarter',
    kind: 'segmented',
    width: 0.68,
    height: 0.68 * (23 / 34),
    center: [0, 0.84, -1.35],
    panelRightAxis: [0, 0, -1],
    panelUpAxis: [0, 1, 0],
    depthAxis: [1, 0, 0],
    outwardAxis: [1, 0, 0],
    maxTriangleDepthDelta: 0.07,
    depthRows: [
      [
        0.896993, 0.90388, 0.910958, 0.915784, 0.919193, 0.919199, 0.918938,
        0.916998, 0.914916, 0.911793, 0.907853, 0.903978, 0.898515,
      ],
      [
        0.926094, 0.928218, 0.930342, 0.931519, 0.932127, 0.932734, 0.932907,
        0.932046, 0.93033, 0.927478, 0.923011, 0.918434, 0.913044,
      ],
      [
        0.943878, 0.943527, 0.944067, 0.945095, 0.946143, 0.947601, 0.948196,
        0.947667, 0.945521, 0.941216, 0.93545, 0.929224, 0.922246,
      ],
      [
        0.956301, 0.956474, 0.95661, 0.959197, 0.964887, 0.968946, 0.9711,
        0.97141, 0.969402, 0.964456, 0.956682, 0.944642, 0.932668,
      ],
      [
        0.964841, 0.968033, 0.969948, 0.978994, 0.983226, 0.985297, 0.985385,
        0.984201, 0.982448, 0.978308, 0.974647, 0.967761, 0.954379,
      ],
      [
        0.972264,
        0.978446,
        0.984213,
        0.990964,
        1.000771,
        1.004549,
        null,
        null,
        null,
        1.00284,
        0.993621,
        0.975462,
        0.967978,
      ],
      [
        0.980657,
        0.985802,
        0.998645,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        0.984892,
      ],
      [
        0.986499,
        0.998872,
        null,
        null,
        null,
        0.99422,
        0.980827,
        0.972152,
        0.982934,
        0.991929,
        null,
        null,
        null,
      ],
      [
        0.99433,
        null,
        null,
        null,
        0.976247,
        null,
        0.982071,
        null,
        0.99311,
        0.949944,
        0.973097,
        null,
        null,
      ],
    ],
  },
  'passenger-rear-quarter': {
    panel: 'passenger-rear-quarter',
    kind: 'segmented',
    width: 0.68,
    height: 0.68 * (23 / 34),
    center: [0, 0.84, -1.35],
    panelRightAxis: [0, 0, 1],
    panelUpAxis: [0, 1, 0],
    depthAxis: [1, 0, 0],
    outwardAxis: [-1, 0, 0],
    maxTriangleDepthDelta: 0.07,
    depthRows: [
      [
        -0.89856, -0.904021, -0.907853, -0.911793, -0.914964, -0.917049,
        -0.91895, -0.919199, -0.919193, -0.915784, -0.910958, -0.90388,
        -0.897021,
      ],
      [
        -0.913108, -0.918442, -0.923061, -0.927599, -0.930369, -0.932137,
        -0.932928, -0.93276, -0.932189, -0.931619, -0.930448, -0.928276,
        -0.926104,
      ],
      [
        -0.922365, -0.929343, -0.935572, -0.941338, -0.945643, -0.947777,
        -0.948231, -0.947629, -0.946222, -0.945217, -0.944189, -0.943649,
        -0.944,
      ],
      [
        -0.932709, -0.944746, -0.956752, -0.964541, -0.969524, -0.971532,
        -0.971153, -0.968968, -0.964965, -0.959311, -0.956679, -0.956572,
        -0.956423,
      ],
      [
        -0.954477, -0.96782, -0.974769, -0.97843, -0.982557, -0.984232,
        -0.98539, -0.985336, -0.983331, -0.979029, -0.97006, -0.968069,
        -0.964898,
      ],
      [
        -0.968085,
        -0.975544,
        -0.993678,
        -1.00284,
        null,
        null,
        null,
        -1.004604,
        -1.000827,
        -0.991036,
        -0.984335,
        -0.978562,
        -0.972317,
      ],
      [
        -0.984942,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        -0.998792,
        -0.985924,
        -0.980779,
      ],
      [
        null,
        null,
        null,
        -0.992418,
        -0.983423,
        -0.97264,
        -0.981273,
        -0.994709,
        null,
        null,
        null,
        -0.999108,
        -0.986621,
      ],
      [
        null,
        null,
        -0.973585,
        -0.950417,
        -0.993599,
        null,
        -0.982559,
        null,
        -0.976735,
        null,
        null,
        null,
        -0.994506,
      ],
    ],
  },
  hood: {
    panel: 'hood',
    kind: 'segmented',
    width: 1.3,
    height: 1.05,
    center: [0, 0, 1.25],
    panelRightAxis: [1, 0, 0],
    panelUpAxis: [0, 0, -1],
    depthAxis: [0, 1, 0],
    outwardAxis: [0, 1, 0],
    maxTriangleDepthDelta: 0.08,
    depthRows: [
      [
        1.086948,
        1.093738,
        1.103417,
        1.110238,
        1.115352,
        1.136873,
        1.148467,
        null,
        null,
        null,
        1.094228,
        1.164994,
        1.191448,
        1.193496,
        1.176882,
        1.052725,
        1.083344,
      ],
      [
        1.107167, 1.12038, 1.129227, 1.136499, 1.143727, 1.149994, 1.151114,
        1.150418, 1.149811, 1.150106, 1.151226, 1.157356, 1.171698, 1.172357,
        1.164822, 1.140778, 1.109525,
      ],
      [
        1.113201, 1.125423, 1.129515, 1.133839, 1.137658, 1.1413, 1.142926,
        1.143996, 1.144761, 1.146262, 1.147118, 1.146853, 1.152062, 1.150685,
        1.147843, 1.131813, 1.111953,
      ],
      [
        1.114744, 1.126032, 1.129837, 1.133545, 1.134681, 1.136152, 1.136622,
        1.137261, 1.13827, 1.138513, 1.136896, 1.136267, 1.135947, 1.134593,
        1.132189, 1.127766, 1.112201,
      ],
      [
        1.134348, 1.130946, 1.126909, 1.126017, 1.126149, 1.127041, 1.125896,
        1.130046, 1.131459, 1.131758, 1.12663, 1.125221, 1.125403, 1.125185,
        1.125565, 1.128435, 1.131562,
      ],
      [
        1.149907, 1.145167, 1.142064, 1.140611, 1.13997, 1.140223, 1.139957,
        1.139791, 1.139586, 1.139352, 1.13939, 1.139472, 1.139068, 1.139415,
        1.140353, 1.142239, 1.145507,
      ],
      [
        1.132484, 1.143776, 1.154682, 1.153367, 1.153358, 1.153289, 1.153128,
        1.152971, 1.152806, 1.152612, 1.152509, 1.152471, 1.152393, 1.152469,
        1.154682, 1.143776, 1.132482,
      ],
      [
        1.092188, 1.096796, 1.106569, 1.134835, 1.130277, 1.126235, 1.129208,
        1.132411, 1.135915, 1.13241, 1.129206, 1.126231, 1.120381, 1.113438,
        1.106568, 1.096792, 1.092198,
      ],
      [
        1.045771, 1.057144, 1.066005, 1.073524, 1.079988, 1.084059, 1.088024,
        1.091982, 1.095682, 1.091979, 1.088018, 1.084055, 1.079985, 1.082635,
        1.066001, 1.057134, 1.045753,
      ],
      [
        1.048729, 1.051143, 1.052637, 1.061682, 1.069757, 1.073846, 1.038559,
        1.041614, 1.042861, 1.041612, 1.038554, 1.073846, 1.069757, 1.061677,
        1.052641, 1.051141, 1.048728,
      ],
      [
        1.03557, 1.041749, 1.043919, 1.045773, 1.046964, 1.047972, 1.04898,
        1.049674, 1.050235, 1.049672, 1.048979, 1.047971, 1.046963, 1.045771,
        1.043918, 1.041747, 1.035535,
      ],
      [
        1.000515, 1.008933, 1.006201, 1.004935, 1.004226, 1.010674, 1.013089,
        1.012159, 1.005736, 1.012159, 1.013089, 1.010672, 1.004226, 1.004935,
        1.006201, 1.008933, 1.000511,
      ],
      [
        1.002889, 0.958059, 0.958384, 0.958464, 0.958519, 0.95844, 0.958467,
        0.958596, 0.958772, 0.958596, 0.958467, 0.95844, 0.95852, 0.958464,
        0.958384, 0.958058, 1.002972,
      ],
    ],
  },
  liftgate: {
    panel: 'liftgate',
    kind: 'segmented',
    width: 1.1,
    height: 0.625,
    center: [0, 1.03, 0],
    panelRightAxis: [-1, 0, 0],
    panelUpAxis: [0, 1, 0],
    depthAxis: [0, 0, 1],
    outwardAxis: [0, 0, -1],
    maxTriangleDepthDelta: 0.08,
    depthRows: [
      [
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
      ],
      [
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
      ],
      [
        -2.369005, -2.415904, -2.447707, -2.4678, -2.478472, -2.488124,
        -2.49315, -2.498567, -2.49315, -2.488125, -2.478481, -2.467829,
        -2.447728, -2.415935, -2.369014,
      ],
      [
        -2.371107, -2.400469, -2.42426, -2.444419, -2.458507, -2.470016,
        -2.475038, -2.479883, -2.475038, -2.470016, -2.458507, -2.444419,
        -2.424288, -2.400486, -2.371108,
      ],
      [
        -2.261647, -2.409619, -2.433612, -2.452789, -2.468424, -2.480148,
        -2.487094, -2.490061, -2.487098, -2.480153, -2.468428, -2.452793,
        -2.433639, -2.409631, -2.261639,
      ],
      [
        -2.380619, -2.403903, -2.422314, -2.393141, -2.409888, -2.41925,
        -2.425353, -2.429948, -2.425357, -2.419261, -2.409889, -2.393141,
        -2.422005, -2.403934, -2.380619,
      ],
      [
        -2.38919, -2.411943, -2.430837, -2.410237, -2.419371, -2.427062,
        -2.431922, -2.435177, -2.431925, -2.42707, -2.419395, -2.410227,
        -2.430837, -2.411943, -2.389222,
      ],
      [
        -2.397487, -2.420217, -2.438279, -2.453589, -2.465134, -2.475195,
        -2.482824, -2.489609, -2.482824, -2.475198, -2.465146, -2.453597,
        -2.438279, -2.420217, -2.397504,
      ],
      [
        -2.408253, -2.430429, -2.448718, -2.463335, -2.474736, -2.483501,
        -2.489621, -2.494262, -2.489624, -2.483504, -2.474736, -2.463341,
        -2.448728, -2.430429, -2.408279,
      ],
    ],
  },
} as const satisfies Partial<Record<ProvisionalPanelId, SurfaceDepthDefinition>>

export const CLOSED_MODEL_SURFACE_PROXIES = {
  hood: buildSurfaceProxy(segmentedDefinitions.hood),
  liftgate: buildSurfaceProxy(segmentedDefinitions.liftgate),
  'driver-front-fender': buildSurfaceProxy(
    segmentedDefinitions['driver-front-fender'],
  ),
  'driver-front-door': buildSurfaceProxy(
    planarDefinitions['driver-front-door'],
  ),
  'driver-rear-door': buildSurfaceProxy(planarDefinitions['driver-rear-door']),
  'driver-rear-quarter': buildSurfaceProxy(
    segmentedDefinitions['driver-rear-quarter'],
  ),
  'passenger-front-fender': buildSurfaceProxy(
    segmentedDefinitions['passenger-front-fender'],
  ),
  'passenger-front-door': buildSurfaceProxy(
    planarDefinitions['passenger-front-door'],
  ),
  'passenger-rear-door': buildSurfaceProxy(
    planarDefinitions['passenger-rear-door'],
  ),
  'passenger-rear-quarter': buildSurfaceProxy(
    segmentedDefinitions['passenger-rear-quarter'],
  ),
} as const satisfies Record<ProvisionalPanelId, ClosedModelSurfaceProxy>
