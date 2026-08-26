import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from 'react'
import {
  DEFAULT_PLACEMENT_TERM,
  MINIMUM_PRINT_HEIGHT_INCHES,
  MINIMUM_PRINT_WIDTH_INCHES,
  PLACEMENT_DURATION_OPTIONS,
  PLACEMENT_TERM_OPTIONS,
  PROVISIONAL_PANEL_SPECS,
  addPlacement,
  estimatePlacement,
  removePlacement,
  setPlacementRotationDegrees,
  updatePlacement,
  type Placement,
  type PlacementKind,
  type PlacementTerm,
  type PlacementUpdate,
} from '../domain/placement'
import { CAMPAIGN_HASH } from '../routes'
import {
  LocalArtworkError,
  decodeLocalArtwork,
  type DecodedLocalArtwork,
} from './localArtwork'
import { PlacementPreview } from './PlacementPreview'
import { pruneUnreachablePlacementArtworkBlobs } from './placementArtworkRetention'

const MAX_HISTORY_ENTRIES = 50
const FREEFORM_PRICING_REFERENCE_PANEL = 'driver-front-door' as const
const METERS_PER_INCH = 0.0254

type HistoryState = {
  readonly past: readonly (readonly Placement[])[]
  readonly present: readonly Placement[]
  readonly future: readonly (readonly Placement[])[]
}

type LocalArtwork = DecodedLocalArtwork & { readonly previewUrl: string }

const initialHistory: HistoryState = {
  past: [],
  present: [],
  future: [],
}

type PlacementStudioPageProps = {
  onPublishDemoPlacement?: (placement: Placement) => void
}

export function PlacementStudioPage({
  onPublishDemoPlacement,
}: PlacementStudioPageProps) {
  const titleRef = useRef<HTMLHeadingElement>(null)
  const nextPlacementIdRef = useRef(1)
  const localArtworkUrlsRef = useRef(new Set<string>())
  const placementArtworkBlobsRef = useRef(new Map<string, Blob>())
  const artworkDecodeRequestRef = useRef(0)
  const localArtworkPreviewUrlRef = useRef<string | null>(null)
  const [historyState, setHistoryState] = useState(initialHistory)
  const [placementKind, setPlacementKind] = useState<PlacementKind>('text')
  const [textDraft, setTextDraft] = useState('YOUR BRAND')
  const [localArtwork, setLocalArtwork] = useState<LocalArtwork | null>(null)
  const [artworkProcessing, setArtworkProcessing] = useState(false)
  const [draftWidthInches, setDraftWidthInches] = useState(18)
  const [draftHeightInches, setDraftHeightInches] = useState(8)
  const [term, setTerm] = useState<PlacementTerm>(DEFAULT_PLACEMENT_TERM)
  const [previewTool, setPreviewTool] = useState<'car' | 'branding'>('car')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [formError, setFormError] = useState('')
  const [announcement, setAnnouncement] = useState(
    'Placement Studio ready. Draft artwork stays in this tab.',
  )

  const placements = historyState.present
  const selectedPlacement =
    placements.find((placement) => placement.id === selectedId) ?? null
  const panelSpec = PROVISIONAL_PANEL_SPECS[FREEFORM_PRICING_REFERENCE_PANEL]

  useEffect(() => {
    const localArtworkUrls = localArtworkUrlsRef.current
    titleRef.current?.focus()
    return () => {
      artworkDecodeRequestRef.current += 1
      localArtworkUrls.forEach((url) => URL.revokeObjectURL(url))
      localArtworkUrls.clear()
    }
  }, [])

  useEffect(() => {
    pruneUnreachablePlacementArtworkBlobs(
      placementArtworkBlobsRef.current,
      historyState,
    )
  }, [historyState])

  const estimatedPlacement = useMemo<Placement>(() => {
    if (selectedPlacement) return selectedPlacement

    const width = clamp(
      draftWidthInches / panelSpec.referenceWidthInches,
      MINIMUM_PRINT_WIDTH_INCHES / panelSpec.referenceWidthInches,
      1,
    )
    const height = clamp(
      draftHeightInches / panelSpec.referenceHeightInches,
      MINIMUM_PRINT_HEIGHT_INCHES / panelSpec.referenceHeightInches,
      1,
    )
    return {
      id: 'proposal-estimate',
      kind: 'text',
      content: 'PROPOSAL',
      x: 0.5,
      y: 0.5,
      width,
      height,
      rotationDegrees: 0,
      requestedWidthInches: draftWidthInches,
      requestedHeightInches: draftHeightInches,
      surface: panelSpec.surface,
      panel: FREEFORM_PRICING_REFERENCE_PANEL,
      term,
      durationMonths:
        term === '12-month' ? PLACEMENT_DURATION_OPTIONS[0] : null,
    }
  }, [draftHeightInches, draftWidthInches, panelSpec, selectedPlacement, term])
  const estimate = estimatePlacement(estimatedPlacement)
  const selectedWidthInches = selectedPlacement
    ? round(
        selectedPlacement.requestedWidthInches ??
          PROVISIONAL_PANEL_SPECS[selectedPlacement.panel]
            .referenceWidthInches * selectedPlacement.width,
      )
    : draftWidthInches
  const selectedHeightInches = selectedPlacement
    ? round(
        selectedPlacement.requestedHeightInches ??
          PROVISIONAL_PANEL_SPECS[selectedPlacement.panel]
            .referenceHeightInches * selectedPlacement.height,
      )
    : draftHeightInches
  const selectedRotationDegrees = selectedPlacement?.rotationDegrees ?? 0

  function commitPlacements(
    transform: (current: readonly Placement[]) => readonly Placement[],
  ) {
    setHistoryState((current) => {
      const next = transform(current.present)
      if (next === current.present) return current
      return {
        past: [...current.past, current.present].slice(-MAX_HISTORY_ENTRIES),
        present: next,
        future: [],
      }
    })
  }

  function revokeOwnedArtworkUrl(url: string) {
    if (!localArtworkUrlsRef.current.delete(url)) return
    URL.revokeObjectURL(url)
  }

  function revivePlacementArtworkUrls(
    placementsToRestore: readonly Placement[],
  ): readonly Placement[] {
    return placementsToRestore.map((placement) => {
      if (
        placement.kind !== 'image' ||
        localArtworkUrlsRef.current.has(placement.content)
      ) {
        return placement
      }
      const blob = placementArtworkBlobsRef.current.get(placement.id)
      if (!blob) return placement
      const content = URL.createObjectURL(blob)
      localArtworkUrlsRef.current.add(content)
      return { ...placement, content }
    })
  }

  async function handleArtworkFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    setFormError('')
    if (!file) return
    const input = event.currentTarget
    const requestId = ++artworkDecodeRequestRef.current
    setArtworkProcessing(true)

    try {
      const decoded = await decodeLocalArtwork(file)
      if (requestId !== artworkDecodeRequestRef.current) return
      const previewUrl = URL.createObjectURL(decoded.blob)
      localArtworkUrlsRef.current.add(previewUrl)
      const previousPreviewUrl = localArtworkPreviewUrlRef.current
      if (previousPreviewUrl) revokeOwnedArtworkUrl(previousPreviewUrl)
      localArtworkPreviewUrlRef.current = previewUrl
      setLocalArtwork({ ...decoded, previewUrl })
      setAnnouncement(
        `${decoded.name} decoded locally at ${decoded.width} by ${decoded.height} pixels and is ready for the preview.`,
      )
    } catch (error) {
      if (requestId !== artworkDecodeRequestRef.current) return
      setFormError(
        error instanceof LocalArtworkError
          ? error.message
          : 'Unable to prepare that image for the local preview.',
      )
      input.value = ''
    } finally {
      if (requestId === artworkDecodeRequestRef.current) {
        setArtworkProcessing(false)
      }
    }
  }

  function handleAddPlacement(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormError('')
    const submitter = (event.nativeEvent as SubmitEvent)
      .submitter as HTMLButtonElement | null
    const publishDemo = submitter?.value === 'publish-demo'

    if (publishDemo) {
      if (!selectedPlacement?.surfaceAnchor || !onPublishDemoPlacement) {
        setFormError(
          'Choose Move branding, then place the selected draft on eligible painted bodywork before showing it on the campaign car.',
        )
        return
      }
      onPublishDemoPlacement(selectedPlacement)
      if (selectedPlacement.kind === 'image') {
        localArtworkUrlsRef.current.delete(selectedPlacement.content)
      }
      setAnnouncement(
        `${selectedPlacement.kind === 'text' ? selectedPlacement.content : 'Uploaded artwork'} shown in the local campaign demo with its current transform.`,
      )
      window.location.hash = CAMPAIGN_HASH
      return
    }

    const imagePlacementUrl =
      placementKind === 'image' && localArtwork
        ? URL.createObjectURL(localArtwork.blob)
        : null
    const content =
      placementKind === 'text' ? textDraft.trim() : imagePlacementUrl
    if (!content) {
      setFormError(
        placementKind === 'text'
          ? 'Enter the branding text to preview.'
          : 'Choose a local image before adding it to the preview.',
      )
      return
    }
    if (imagePlacementUrl) localArtworkUrlsRef.current.add(imagePlacementUrl)

    const width = clamp(
      draftWidthInches / panelSpec.referenceWidthInches,
      MINIMUM_PRINT_WIDTH_INCHES / panelSpec.referenceWidthInches,
      1,
    )
    const height = clamp(
      draftHeightInches / panelSpec.referenceHeightInches,
      MINIMUM_PRINT_HEIGHT_INCHES / panelSpec.referenceHeightInches,
      1,
    )
    const placement: Placement = {
      id: `proposal-${nextPlacementIdRef.current++}`,
      kind: placementKind,
      content,
      x: 0.5,
      y: 0.5,
      width,
      height,
      rotationDegrees: 0,
      requestedWidthInches: draftWidthInches,
      requestedHeightInches: draftHeightInches,
      surface: panelSpec.surface,
      panel: FREEFORM_PRICING_REFERENCE_PANEL,
      term,
      durationMonths:
        term === '12-month' ? PLACEMENT_DURATION_OPTIONS[0] : null,
    }

    try {
      commitPlacements((current) => addPlacement(current, placement))
      if (placement.kind === 'image' && localArtwork) {
        placementArtworkBlobsRef.current.set(placement.id, localArtwork.blob)
      }
      setSelectedId(placement.id)
      setPreviewTool('branding')
      setAnnouncement(
        `${placementKind === 'text' ? textDraft.trim() : localArtwork?.name} added to the private proposal. Placing it on visible painted bodywork now.`,
      )
    } catch (error) {
      if (imagePlacementUrl) revokeOwnedArtworkUrl(imagePlacementUrl)
      setFormError(
        error instanceof Error ? error.message : 'Unable to add the placement.',
      )
    }
  }

  function handleSelect(placementId: string | null) {
    setSelectedId(placementId)
    if (!placementId) return
    const placement = placements.find((item) => item.id === placementId)
    if (placement) {
      setTerm(placement.term)
    }
  }

  function handleUpdate(
    placementId: string,
    update: PlacementUpdate,
    recordHistory: boolean,
  ) {
    setHistoryState((current) => {
      const next = updatePlacement(current.present, placementId, update)
      return recordHistory
        ? {
            past: [...current.past, current.present].slice(
              -MAX_HISTORY_ENTRIES,
            ),
            present: next,
            future: [],
          }
        : { ...current, present: next }
    })
    setAnnouncement('Placement position or size updated.')
  }

  function handleDelete(placementId: string) {
    const placement = placements.find((item) => item.id === placementId)
    if (!placement) return
    if (placement.kind === 'image') revokeOwnedArtworkUrl(placement.content)
    commitPlacements((current) => removePlacement(current, placementId))
    if (selectedId === placementId) setSelectedId(null)
    setAnnouncement('Placement removed from the private proposal.')
  }

  function handleUndo() {
    setHistoryState((current) => {
      const previous = current.past.at(-1)
      if (!previous) return current
      return {
        past: current.past.slice(0, -1),
        present: revivePlacementArtworkUrls(previous),
        future: [current.present, ...current.future],
      }
    })
    setSelectedId(null)
    setAnnouncement('Last placement change undone.')
  }

  function handleClear() {
    if (placements.length === 0) return
    placements.forEach((placement) => {
      if (placement.kind === 'image') revokeOwnedArtworkUrl(placement.content)
    })
    commitPlacements(() => [])
    setSelectedId(null)
    setAnnouncement('Private proposal cleared.')
  }

  function handleDimensionChange(axis: 'width' | 'height', rawValue: number) {
    const minimum =
      axis === 'width'
        ? MINIMUM_PRINT_WIDTH_INCHES
        : MINIMUM_PRINT_HEIGHT_INCHES
    const value = Math.max(
      Number.isFinite(rawValue) ? rawValue : minimum,
      minimum,
    )

    if (!selectedPlacement) {
      if (axis === 'width') setDraftWidthInches(value)
      else setDraftHeightInches(value)
      return
    }

    const reference =
      axis === 'width'
        ? panelSpec.referenceWidthInches
        : panelSpec.referenceHeightInches
    const normalized = clamp(value / reference, 0.0001, 1)
    const currentAnchor = selectedPlacement.surfaceAnchor
    const nextProjectionSize = currentAnchor
      ? {
          ...currentAnchor.projectionSize,
          [axis]: value * METERS_PER_INCH,
          depth: clamp(
            Math.max(
              axis === 'width'
                ? value * METERS_PER_INCH
                : currentAnchor.projectionSize.width,
              axis === 'height'
                ? value * METERS_PER_INCH
                : currentAnchor.projectionSize.height,
            ) * 0.45,
            0.08,
            0.45,
          ),
        }
      : undefined
    if (axis === 'width') {
      handleUpdate(
        selectedPlacement.id,
        {
          width: normalized,
          requestedWidthInches: value,
          surfaceAnchor:
            currentAnchor && nextProjectionSize
              ? { ...currentAnchor, projectionSize: nextProjectionSize }
              : undefined,
        },
        true,
      )
    } else {
      handleUpdate(
        selectedPlacement.id,
        {
          height: normalized,
          requestedHeightInches: value,
          surfaceAnchor:
            currentAnchor && nextProjectionSize
              ? { ...currentAnchor, projectionSize: nextProjectionSize }
              : undefined,
        },
        true,
      )
    }
  }

  function handleRotationChange(rawValue: number) {
    if (!selectedPlacement) return
    const rotationUpdate = setPlacementRotationDegrees(
      selectedPlacement,
      Number.isFinite(rawValue) ? rawValue : 0,
    )
    handleUpdate(
      selectedPlacement.id,
      {
        ...rotationUpdate,
        surfaceAnchor: selectedPlacement.surfaceAnchor
          ? {
              ...selectedPlacement.surfaceAnchor,
              rotationDegrees: rotationUpdate.rotationDegrees ?? 0,
            }
          : undefined,
      },
      true,
    )
  }

  function handleTermChange(nextTerm: PlacementTerm) {
    setTerm(nextTerm)
    if (!selectedPlacement) return
    handleUpdate(
      selectedPlacement.id,
      {
        term: nextTerm,
        durationMonths:
          nextTerm === '12-month' ? PLACEMENT_DURATION_OPTIONS[0] : null,
      },
      true,
    )
  }

  return (
    <main className="placement-studio" id="main-content">
      <div className="placement-studio__shell">
        <header className="placement-studio__header">
          <div>
            <a className="placement-studio__back" href={CAMPAIGN_HASH}>
              Back to campaign
            </a>
            <p className="placement-studio__utility">Private local tool</p>
            <h1 ref={titleRef} tabIndex={-1}>
              Placement Studio
            </h1>
            <p className="placement-studio__lede">
              Orbit an interactive 3D preview, then position, resize, and rotate
              branding directly on the car while comparing a provisional
              placement estimate.
            </p>
          </div>
          <div className="placement-studio__status" role="status">
            <span aria-hidden="true" /> Local only · no upload
          </div>
        </header>

        <div className="placement-studio__workspace">
          <PlacementPreview
            placements={placements}
            selectedId={selectedId}
            activeTool={previewTool}
            onActiveToolChange={setPreviewTool}
            onSelect={handleSelect}
            onUpdate={handleUpdate}
            onDelete={handleDelete}
            onSurfaceStatus={(message, kind) => {
              if (kind === 'error') setFormError(message)
              else {
                setFormError('')
                setAnnouncement(message)
              }
            }}
          />

          <aside
            className="placement-studio__inspector"
            aria-label="Branding controls"
          >
            <form onSubmit={handleAddPlacement} noValidate>
              <section className="placement-studio__section">
                <div className="placement-studio__step-heading">
                  <span>01</span>
                  <h2>Brand asset</h2>
                </div>
                <fieldset className="placement-studio__asset-modes">
                  <legend className="sr-only">Brand asset type</legend>
                  <label>
                    <input
                      type="radio"
                      name="asset-kind"
                      value="text"
                      checked={placementKind === 'text'}
                      onChange={() => setPlacementKind('text')}
                    />
                    Text
                  </label>
                  <label>
                    <input
                      type="radio"
                      name="asset-kind"
                      value="image"
                      checked={placementKind === 'image'}
                      onChange={() => setPlacementKind('image')}
                    />
                    Image / icon
                  </label>
                </fieldset>

                {placementKind === 'text' ? (
                  <label className="placement-studio__field">
                    <span>Branding text</span>
                    <input
                      type="text"
                      value={textDraft}
                      maxLength={40}
                      aria-describedby="studio-privacy-note"
                      onChange={(event) => setTextDraft(event.target.value)}
                    />
                  </label>
                ) : (
                  <>
                    <label className="placement-studio__upload">
                      <span>
                        {artworkProcessing
                          ? 'Processing artwork…'
                          : (localArtwork?.name ?? 'Choose local artwork')}
                      </span>
                      <small>PNG, JPEG, or WebP · 5 MB maximum</small>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp,.png,.jpg,.jpeg,.webp"
                        aria-describedby="studio-privacy-note"
                        disabled={artworkProcessing}
                        onChange={handleArtworkFile}
                      />
                    </label>
                    {localArtwork ? (
                      <figure className="placement-studio__artwork-preview">
                        <img
                          alt={`Local preview of ${localArtwork.name}`}
                          src={localArtwork.previewUrl}
                        />
                        <figcaption>
                          {localArtwork.width} × {localArtwork.height} px ·
                          decoded locally
                        </figcaption>
                      </figure>
                    ) : null}
                  </>
                )}
                <p id="studio-privacy-note" className="placement-studio__help">
                  Your artwork stays in this tab and is cleared when you leave
                  or reload. Nothing is submitted or reserved here.
                </p>
              </section>

              <section className="placement-studio__section">
                <div className="placement-studio__step-heading">
                  <span>02</span>
                  <h2>Size and term</h2>
                </div>
                <label className="placement-studio__field">
                  <span>Placement term</span>
                  <select
                    value={selectedPlacement?.term ?? term}
                    onChange={(event) =>
                      handleTermChange(event.target.value as PlacementTerm)
                    }
                  >
                    {PLACEMENT_TERM_OPTIONS.map((option) => (
                      <option key={option} value={option}>
                        {option === '12-month'
                          ? '12 months'
                          : 'Permanent campaign placement · $50K–$100K'}
                      </option>
                    ))}
                  </select>
                </label>

                <div className="placement-studio__dimensions">
                  <label className="placement-studio__field">
                    <span>Requested width (in)</span>
                    <input
                      type="number"
                      min={MINIMUM_PRINT_WIDTH_INCHES}
                      step="0.5"
                      value={selectedWidthInches}
                      onChange={(event) =>
                        handleDimensionChange(
                          'width',
                          event.target.valueAsNumber,
                        )
                      }
                    />
                  </label>
                  <label className="placement-studio__field">
                    <span>Requested height (in)</span>
                    <input
                      type="number"
                      min={MINIMUM_PRINT_HEIGHT_INCHES}
                      step="0.5"
                      value={selectedHeightInches}
                      onChange={(event) =>
                        handleDimensionChange(
                          'height',
                          event.target.valueAsNumber,
                        )
                      }
                    />
                  </label>
                  <label className="placement-studio__field">
                    <span>Rotation (deg)</span>
                    <input
                      type="number"
                      min="-180"
                      max="180"
                      step="1"
                      value={selectedRotationDegrees}
                      disabled={!selectedPlacement}
                      onChange={(event) =>
                        handleRotationChange(event.target.valueAsNumber)
                      }
                    />
                  </label>
                </div>
                <p className="placement-studio__help">
                  3 × 3 in minimum. Reference dimensions are provisional until
                  the delivered vehicle is physically measured. Add the draft,
                  switch to Move branding, and point directly at eligible
                  painted bodywork. The 3D projection is a concept preview, not
                  a print or installer template.
                  {estimate.term === 'campaign-lifetime'
                    ? ' Permanent means the working life of this campaign vehicle—not forever—and requires a reviewed written agreement.'
                    : ''}
                </p>
              </section>

              {formError ? (
                <p className="placement-studio__error" role="alert">
                  {formError}
                </p>
              ) : null}
              <div className="placement-studio__submit-actions">
                <button
                  className="placement-studio__primary"
                  type="submit"
                  value="draft"
                  disabled={artworkProcessing}
                >
                  Add to proposal
                </button>
                <button
                  className="placement-studio__demo-publish"
                  type="submit"
                  value="publish-demo"
                  disabled={
                    !onPublishDemoPlacement ||
                    artworkProcessing ||
                    !selectedPlacement?.surfaceAnchor
                  }
                >
                  Show selected on campaign
                  <span>Local demo only · not approval</span>
                </button>
              </div>
            </form>

            <section
              className="placement-studio__section placement-studio__estimate"
              aria-labelledby="estimate-title"
            >
              <div className="placement-studio__step-heading">
                <span>03</span>
                <h2 id="estimate-title">Proposal estimate</h2>
              </div>
              <dl>
                <div>
                  <dt>Reference size</dt>
                  <dd>
                    {estimate.estimatedWidthInches} ×{' '}
                    {estimate.estimatedHeightInches} in
                  </dd>
                </div>
                <div>
                  <dt>Reference area</dt>
                  <dd>{estimate.estimatedAreaSquareFeet} sq ft</dd>
                </div>
                <div>
                  <dt>Term</dt>
                  <dd>
                    {estimate.term === '12-month'
                      ? '12 months · fixed'
                      : 'Campaign vehicle lifetime'}
                  </dd>
                </div>
                <div>
                  <dt>
                    {estimate.term === '12-month'
                      ? 'Sponsorship subtotal'
                      : 'Permanent sponsorship estimate'}
                  </dt>
                  <dd>{formatCurrency(estimate.sponsorshipSubtotalUsd)}</dd>
                </div>
                <div>
                  <dt>Production estimate</dt>
                  <dd>{formatCurrency(estimate.productionEstimateUsd)}</dd>
                </div>
                <div className="placement-studio__estimate-total">
                  <dt>Illustrative total</dt>
                  <dd>{formatCurrency(estimate.totalEstimateUsd)}</dd>
                </div>
              </dl>
              <p>{estimate.disclosure}</p>
            </section>

            <section
              className="placement-studio__section"
              aria-labelledby="proposal-items-title"
            >
              <div className="placement-studio__step-heading">
                <span>04</span>
                <h2 id="proposal-items-title">Draft proposal</h2>
              </div>
              {placements.length === 0 ? (
                <p className="placement-studio__empty-list">
                  No branding added yet.
                </p>
              ) : (
                <ul className="placement-studio__list">
                  {placements.map((placement) => (
                    <li
                      key={placement.id}
                      data-selected={placement.id === selectedId || undefined}
                    >
                      <button
                        type="button"
                        onClick={() => handleSelect(placement.id)}
                      >
                        <span>
                          {placement.kind === 'text'
                            ? placement.content
                            : 'Uploaded artwork'}
                        </span>
                        <small>
                          {placement.surfaceAnchor
                            ? 'Placed on painted bodywork'
                            : 'Choose a painted location on the car'}
                        </small>
                      </button>
                      <button
                        type="button"
                        aria-label={`Remove ${placement.kind === 'text' ? placement.content : 'uploaded artwork'}`}
                        onClick={() => handleDelete(placement.id)}
                      >
                        Remove
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              <div className="placement-studio__actions">
                <button
                  type="button"
                  disabled={historyState.past.length === 0}
                  onClick={handleUndo}
                >
                  Undo
                </button>
                <button
                  type="button"
                  disabled={!selectedPlacement}
                  onClick={() =>
                    selectedPlacement && handleDelete(selectedPlacement.id)
                  }
                >
                  Delete selected
                </button>
                <button
                  type="button"
                  disabled={placements.length === 0}
                  onClick={handleClear}
                >
                  Clear
                </button>
              </div>
            </section>
          </aside>
        </div>

        <section
          className="placement-studio__notice"
          aria-labelledby="studio-boundary-title"
        >
          <p className="placement-studio__utility">Review boundary</p>
          <h2 id="studio-boundary-title">A draft is not a live placement</h2>
          <p>
            Adding artwork here creates only a private concept. It can appear on
            the main campaign car only after the owner and a qualified installer
            accept the artwork, measured fit, surface clearance, price, and
            term. Pending, rejected, and draft records never publish
            automatically.
          </p>
        </section>
      </div>
      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
    </main>
  )
}

function clamp(value: number, minimum: number, maximum: number) {
  return Math.min(Math.max(value, minimum), maximum)
}

function round(value: number) {
  return Math.round(value * 10) / 10
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(value)
}
