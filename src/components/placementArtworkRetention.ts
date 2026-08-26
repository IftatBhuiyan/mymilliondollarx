import type { Placement } from '../domain/placement'

export type PlacementHistorySnapshot = {
  readonly past: readonly (readonly Placement[])[]
  readonly present: readonly Placement[]
  readonly future: readonly (readonly Placement[])[]
}

export function pruneUnreachablePlacementArtworkBlobs(
  blobs: Map<string, Blob>,
  history: PlacementHistorySnapshot,
) {
  const reachableIds = new Set<string>()
  for (const placements of [
    ...history.past,
    history.present,
    ...history.future,
  ]) {
    for (const placement of placements) reachableIds.add(placement.id)
  }
  for (const placementId of blobs.keys()) {
    if (!reachableIds.has(placementId)) blobs.delete(placementId)
  }
}
