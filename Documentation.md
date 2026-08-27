# Million Dollar Model X — Project Log

This file is the append-only operational record for meaningful work. Each entry should capture scope, files changed, commands/tools used, output or evidence, decisions, failures/fixes, risks, and next actions.

## 2026-08-13 — M0 / WP0.1 start: project foundation and concept discovery

### Scope

- Translate the owner's “million-dollar Model X” idea into a concrete product hypothesis.
- Inspect the supplied Million Dollar Toilet reference.
- Establish the required durable project files because the workspace began empty.
- Research relevant precedents and constraints.
- Prepare multiple visual directions before any frontend implementation is locked.

### Starting state

- Workspace: `/Users/iftatbhuiyan/MillionDollarX`
- Directory was empty.
- The directory was not a Git repository.
- No application framework, dependencies, source files, tests, assets, or project control documents existed.

### Inputs reviewed

- User intent: purchase of a Tesla Model X from Carvana and desire to create a personal campaign inspired by million-dollar object/site projects.
- Reference image: `/var/folders/b5/vgl3mkws5j5f6l4b4wbysk5w0000gp/T/codex-clipboard-a6d42e1b-d5ab-4e63-9793-d2f536f1c254.png`
- Reference evidence visible in the screenshot: a creator offers brand-logo placements on a physical toilet, publicly displays progress toward $1,000,000, and uses the object's evolving appearance as shareable content.

### Commands and output summaries

- `pwd` confirmed the workspace path.
- `rg --files` found no project files.
- `ls -la` showed an empty directory.
- `git status --short --branch` reported that the directory is not a Git repository.
- The supplied screenshot was opened at original detail for visual inspection.
- The frontend app-builder and image-generation skill instructions were reviewed before concept work.

### Files created in this subtask

- `Prompt.md` — product goal, intent, working campaign hypothesis, audiences, required surfaces, principles, non-goals, constraints, open decisions, and current source pointer.
- `Plan.md` — milestone/work-package plan, metrics, acceptance criteria, provisional validation, and rollback/stop conditions.
- `Documentation.md` — this start/evidence entry.
- `Implement.md` and `Setup.md` are delegated as a separate documentation slice and require primary-agent review before acceptance.

### Initial decisions

- Treat the first pass as concept/foundation work, not production implementation.
- Model the offer as a finite physical vehicle placement paired with a digital twin and public ledger, subject to research and user approval.
- Keep payment disabled until deliverables, terms, moderation, refunds, accounting definition, and operational/legal prerequisites are defined.
- Develop multiple visual directions before choosing the production design.
- Keep vehicle details, personal records, location, credentials, and payment data private by default.

### Known unknowns and risks

- Exact vehicle details and delivery assets are not yet available.
- The public campaign name, placement duration, inventory geometry, prices, counter definition, and sponsor deliverables are undecided.
- Tesla/Carvana non-affiliation and trademark presentation require careful language and current-source review.
- Vehicle decal/wrap rules, insurance implications, tax treatment, sponsor contract terms, and production constraints require jurisdiction- and fact-specific confirmation.
- A million-dollar target is a creative campaign goal, not a representation that sales, impressions, or sponsor outcomes are guaranteed.

### Next actions

1. Review current precedent and official-source risk research.
2. Reconcile and accept or amend the delegated `Implement.md` and `Setup.md` drafts.
3. Draft a mathematically coherent offer/inventory architecture.
4. Generate and inspect distinct visual concept directions.
5. Record the concept recommendation and questions that require owner choice before implementation.

## 2026-08-13 — M0 / WP0.3: owner-supplied Sketchfab vehicle model intake

### Input

- Owner supplied local download: `/Users/iftatbhuiyan/Downloads/tesla-model-x-part-2`
- The source download remains unchanged.

### Inspection evidence

- The download contains one `72,322,707`-byte COLLADA source file inside `TESLA+MODEL+X (2).zip` plus a small asphalt texture.
- COLLADA metadata identifies SketchUp 21.0.339, inch units, Z-up orientation, and a 2024-06-03 creation timestamp.
- The matching Sketchfab listing is `TESLA MODEL X (Part 2)` by `BIG FAN 3D '92 NICE MODELS` (`@Number1FanGuy98`), model ID `6909a6bd5948474a9832482fbc38c47a`.
- The listing reports approximately 1.2 million triangles and 562,300 vertices and labels the model `CC Attribution`.
- Source: https://sketchfab.com/3d-models/tesla-model-x-part-2-6909a6bd5948474a9832482fbc38c47a
- CC BY 4.0 permits commercial sharing/adaptation with appropriate credit, a license link, and an indication of modifications, without implying creator endorsement: https://creativecommons.org/licenses/by/4.0/

### Assessment

- The source is promising for an interactive digital vehicle map but is not web-ready at its current polygon count and source size.
- Any production derivative needs geometry reduction, web-format conversion, material/texture review, performance budgets, visual comparison, and a durable attribution notice.
- The exact Sketchfab license version should be retained with the downloaded record or reconfirmed at implementation time; trademark and other third-party rights are not granted merely by a CC license.

### Failure recorded before retry

- A temporary copy was extracted under `tmp/model-inspection/` for read-only inspection.
- Quick Look did not emit a preview.
- A SceneKit render attempt failed because macOS quarantine on the temporary downloaded copy returned `NSCocoaErrorDomain Code=257` / `NSPOSIXErrorDomain Code=1` (“Operation not permitted”).
- Planned fix: remove the quarantine attribute only from the temporary inspection copy, retry the preview, and leave the owner download untouched.

### Preview retry result

- Removing `com.apple.quarantine` from the temporary copy did not resolve SceneKit access; the retry returned the same Cocoa/POSIX permission error.
- The temporary copy still carried `com.apple.provenance`. The next bounded diagnostic is to clear all extended attributes from that disposable copy and retry once. If SceneKit still cannot load it, visual inspection remains blocked until the planned web conversion/toolchain step; the source metadata and published Sketchfab viewer remain available for assessment.
- Clearing all extended attributes from the temporary copy and retrying SceneKit produced the same access error. Per the stop condition above, further preview attempts are deferred to the selected conversion/toolchain work package rather than changing or installing tools during concept work.

## 2026-08-13 — M0 / WP0.1 and WP0.3: live Million Dollar Toilet interaction review

### User clarification

- The owner explicitly wants the project to feel like other “million-dollar sites,” with https://milliondollartoilet.com/ as the principal example.
- This rules out treating a conventional luxury-car marketing page as the default product shell.

### Live browser evidence

- The desktop experience is a single full-viewport WebGL stage rather than a scrolling landing page.
- The sponsored toilet remains central on a black perspective grid while the project title, `$879,500 remaining`, `12% complete`, current highest spender, and `Start here` control stay visible.
- `Start here` opens a short plain-language explanation: the goal is to make $1,000,000 by selling ad space on the toilet.
- Continuing opens a chronological 25-item campaign-media sequence, beginning with the origin video.
- Clicking a sponsor mark opens a spatially connected detail panel containing sponsor name, amount paid, description, and embedded campaign video.
- The visible conversion path is high-touch `Contact` email rather than an immediate public checkout.
- Page inspection observed React 18.2 and Three.js r128 loaded from CDN and three high-resolution canvas elements. This is precedent evidence only, not a chosen implementation architecture.

### Adaptation decision

- Preserve the genre mechanics: full-screen 3D object, simple million-dollar premise, remaining/complete counter, highest-spender recognition, onboarding story, clickable sponsor marks, and proof/content panels.
- Make the result original to the Model X: vehicle-safe zone map, rotatable road/studio presentation, physical-install proof, digital sponsor twin, and the owner's own episodic story.
- Do not copy the toilet site's exact code, assets, wording, or overall trade dress.
- The supplied Sketchfab car model is a potential source for the interactive stage after optimization and attribution review.

## 2026-08-13 — M0 concept evidence pack and handoff

### Research and durable outputs

- `docs/PrecedentResearch.md` records the original Million Dollar Homepage, current Million Dollar Toilet, earlier Model 3 attempt, Pixelotto caution, and project implications with source links and evidence labels.
- `docs/LaunchRiskChecklist.md` records staged pre-prototype, pre-payment, pre-install, and operational gates from official sources. It is a working checklist, not professional advice or clearance.
- `docs/AssetRegister.md` records the supplied 3D model, observed source/license information, optimization requirements, inspection failure, and generated concept artifacts.
- `docs/CampaignModel.md` proposes an auditable 1,000-road-pixel inventory at $1,000 per unit, a four-pixel minimum, media-package ladder, paid-total definition, high-touch approval flow, and physical rules.

### Concept artifacts

- `design/concepts/direction-a-precision-machine.png` — premium automotive landing direction.
- `design/concepts/direction-b-internet-artifact.png` — colorful homepage/pixel-grid direction.
- `design/concepts/direction-c-road-ledger.png` — documentary/editorial direction.
- `design/concepts/direction-d-object-stage.png` — revised full-screen immersive Model X stage aligned to the owner's live reference.
- `design/concepts/direction-d-sponsor-detail.png` — selected sponsor/video/proof interaction state.
- `design/ConceptDirections.md` compares all directions and recommends Direction D as the product shell, Direction B for inventory arithmetic, and Direction C for story/ledger overlays.

### Validation and review

- All five concept PNGs were saved in the workspace and opened at original detail for visual review.
- Direction D default and selected-sponsor states are both `1536 × 1024`; the corrected default removed the initially generated manufacturer emblem.
- The live reference was inspected in a real browser at desktop size, including first view, onboarding modal, origin-video sequence, and a clicked sponsor-media panel.
- Documentation was reviewed after delegated work; no packages, external accounts, payments, deployment, production uploads, or Git changes were made.
- The disposable `tmp/model-inspection/` copy created for preview diagnostics was moved to Trash at handoff; the owner-supplied download remains untouched.
- The source workspace is still not a Git repository, so Git diff/status validation is unavailable.

### Current recommendation

- Product shell: Direction D, a full-viewport rotatable 3D car with always-visible goal/progress, interactive inventory, story onboarding, and spatial sponsor media/proof panels.
- Inventory: 1,000 logical road pixels × $1,000, sold in contiguous blocks with a provisional four-pixel minimum.
- Conversion: inquiry and human approval first; hosted payment only after creative and placement acceptance.
- Content: the owner journey and each installation/reveal form the episodic story; do not promise unverified reach or business results.

### Acceptance status and next actions

- M0 research and concept-alternative evidence are complete for this review point.
- M0 is not complete because the owner has not yet accepted a production direction, pricing/inventory model, vehicle term, public story, or disclosure level.
- After owner approval, begin a separate M1 stack/toolchain decision, exact-license capture, disposable 3D conversion/optimization spike, and fixture-data prototype. Payment and physical installation remain out of scope until their documented gates are met.

## 2026-08-13 — M1 / WP1.1 start: approved interactive prototype

### Authorization and scope

- The owner requested implementation after reviewing the Direction D concept and proposed 1,000-road-pixel model.
- Direction D is now the accepted production visual specification for M1.
- Build the full-screen interactive vehicle stage, visible campaign counter, data-driven available/sold placements, story onboarding, sponsor proof panel, and local-only inquiry confirmation.
- Live payment, external form submission, public deployment, analytics, sponsor uploads, administrative operations, and physical decal installation remain out of scope.

### Acceptance criteria and validation

- M1 acceptance criteria in `Plan.md` apply, including faithful desktop/mobile implementation, working interaction states, data-driven inventory, focused tests, build/type/lint validation, Browser QA, and concept-to-render comparison.
- Authoritative commands are now `pnpm typecheck`, `pnpm lint`, `pnpm test --run`, `pnpm build`, and `pnpm preview --host 127.0.0.1`, followed by Browser checks at `1536 × 1024` and mobile size.
- The optimized vehicle derivative must meet the documented performance/rights gates or fall back rather than shipping the 72.3 MB COLLADA source.

### Workstream boundaries

- Main implementation: repository/toolchain bootstrap, React architecture, integration, tests, browser QA, and documentation reconciliation.
- Delegated 3D slice: disposable conversion/optimization feasibility and metrics; the owner download must remain untouched.
- Delegated design slice: exact production design-system and fidelity inventory from the accepted concept.
- Delegated package slice: official-doc and registry verification for package compatibility and seven-day release age before installation.

### Starting environment evidence

- Workspace remains outside Git at start of M1.
- Observed tools: Node `v25.8.0`, pnpm `11.1.1`, pnpm `minimumReleaseAge=10080`.
- No application packages are installed and no external accounts are connected.

## 2026-08-13 — M1 / WP1.1: toolchain and package gate

### Supported runtime decision

- Use the already-installed Node `22.22.2` runtime and Corepack pnpm `11.21.0` for project commands.
- Do not use the shell-default Node `25.8.0`: the Node project lists the odd-numbered 25 line as end-of-life, while production applications should use an Active or Maintenance LTS release.
- Vite 8 requires Node `^20.19.0 || >=22.12.0`; Node `22.22.2` satisfies that engine range.
- Sources checked 2026-08-13: https://nodejs.org/en/about/previous-releases and https://vite.dev/guide/

### Exact package matrix

Registry publication timestamps were checked against a conservative `2026-08-06T00:00:00Z` cutoff, which is earlier than the exact seven-day cutoff at installation time. Every selected version predates that conservative cutoff, so no `minimumReleaseAge` override is authorized or needed.

| Package | Pinned version | Registry publication date (UTC) | Compatibility note |
| --- | ---: | --- | --- |
| `react`, `react-dom` | `19.2.8` | 2026-07-21 | React DOM peers exactly with React `^19.2.8`. |
| `three` | `0.185.1` | 2026-07-01 | Exceeds Fiber and Drei minimums. |
| `@react-three/fiber` | `9.7.0` | 2026-07-31 | React/DOM `>=19 <19.3`; Three `>=0.156`. |
| `@react-three/drei` | `10.7.7` | 2025-11-13 | React/DOM `^19`, Fiber `^9`, Three `>=0.159`. |
| `vite` | `8.2.0` | 2026-07-30 | Node `^20.19.0 || >=22.12.0`. |
| `@vitejs/plugin-react` | `6.0.5` | 2026-07-30 | Vite `^8`; same Node floor as Vite. |
| `typescript` | `6.0.3` | 2026-04-16 | Kept below typescript-eslint's `<6.1` ceiling. |
| `vitest` | `4.1.10` | 2026-07-06 | Accepts Node 22 and Vite 8. |
| `jsdom` | `30.0.1` | 2026-07-29 | Explicitly supports Node `^22.22.2`. |
| `eslint` | `10.8.0` | 2026-07-24 | Supports Node `^22.13.0`; compatible with selected plugins. |
| `typescript-eslint` | `8.66.0` | 2026-08-03 | ESLint 10 supported; TypeScript `<6.1` required. |
| Testing Library packages | exact pins in `package.json` | 2025-07-27 to 2026-08-03 | React 19 / DOM 10 compatible set. |
| Type definitions and lint/format helpers | exact pins in `package.json` | 2026-02-01 to 2026-08-04 | All accept Node 22.22.2. |

Primary compatibility sources checked 2026-08-13: https://r3f.docs.pmnd.rs/getting-started/installation, https://v4.vitest.dev/guide/features, https://typescript-eslint.io/users/dependency-versions/, https://eslint.org/docs/latest/use/configure/configuration-files, https://prettier.io/docs/install.html, and https://pnpm.io/settings#minimumreleaseage.

### Design contract

- `design/ProductionDesignSpec.md` now locks the accepted default, installed-sponsor, available-zone, story, inquiry, and confirmation states.
- It records native layout targets, responsive behavior, exact visible copy, accessible semantic alternatives, reduced-motion behavior, scene composition, and a fidelity checklist.
- `design/concepts/direction-d-mobile.png` was generated and reviewed as the responsive proportion reference; it is an illustrative specification image, not production UI.

## 2026-08-13 — Future change recorded: FSD Visuals

### Owner direction

- The owner does not want the dark Million Dollar Toilet-inspired matrix/grid treatment to remain the long-term UI.
- A future redesign is titled **FSD Visuals** and should evoke the bright, animated road-world qualities in four owner-supplied references from Tesla's circa-2020–2022 Autopilot/FSD marketing presentation.
- This is deliberately deferred: the current Direction D prototype remains the M1 baseline, and FSD Visuals will be concepted and approved in a later work package rather than silently changing implementation mid-build.

### Durable artifacts and boundaries

- Added `design/FSD-Visuals.md` with the future visual thesis, campaign translation, candidate scenes, interaction direction, originality/safety boundaries, work-package gates, and acceptance sketch.
- Preserved the four supplied screenshots under `design/references/fsd-visuals/` with descriptive filenames; `docs/AssetRegister.md` records dimensions, SHA-256 hashes, and private-reference-only status.
- Updated `Prompt.md` and `Plan.md` so the change survives chat history and is clearly deferred.
- The future build may use a high-key white perception world, simplified traffic, an emphasized campaign Model X, pale-blue route cues, interchanges, and parking-overview scenes. It must not reuse the captures, Tesla wordmark, proprietary interface/assets, or imply actual autonomous-driving, sensor, navigation, safety, or vehicle-connected functionality.

### Validation

- Opened and inspected all four supplied images at original detail before documenting their shared visual qualities.
- Verified the copied reference dimensions with `sips` and recorded SHA-256 checksums with `shasum -a 256`.
- Confirmed the current M1 scope is unchanged and no active source implementation was restyled by this deferred request.

## 2026-08-13 — M1 / WP1.1: repository and dependency bootstrap

- Added the exact-pinned `package.json`, Node `22.22.2` `.nvmrc`, pnpm workspace age policy, TypeScript project references, Vite/Vitest configuration, ESLint flat configuration, Prettier configuration, HTML shell, and scoped ignore rules.
- Initialized Git on branch `main` as the intentional review boundary required by the bootstrap gate. No remote, hook, account, or external service was configured.
- Ran `PATH=/Users/iftatbhuiyan/.nvm/versions/node/v22.22.2/bin:$PATH corepack pnpm install` with `minimumReleaseAge: 10080`; exit `0` in 13.3 seconds.
- pnpm resolved 312 packages and installed 289 from exact direct-dependency pins. The lockfile was generated successfully; no package-age override or ignored-version exclusion was needed.
- The installer reported newer Drei, TypeScript, and Vite versions as available; those were intentionally not selected because the reviewed matrix prioritizes compatibility and release-age margin.

## 2026-08-13 — M1 / WP1.1: first focused typecheck failure

- Ran `pnpm typecheck` after adding the initial shell and stage components; exit `2`.
- The check correctly caught temporarily missing concurrently assigned files (`src/domain/campaign.ts`, `src/App.tsx`), missing Vite import-meta declarations, and the stylesheet side-effect import while the app assembly was incomplete.
- Added `src/vite-env.d.ts` for Vite client declarations. The domain and root app files remain pending integration rather than being stubbed inconsistently; rerun is required after the delegated slices land.

### Integration rerun failure

- Reran `pnpm typecheck` after the domain and panel slices landed; exit `2`.
- The new view-model adapter correctly revealed that TypeScript's narrow immutable fixture union does not expose optional `sponsorId` and `destinationUrl` fields on every member.
- Fixed the adapter with explicit property-presence narrowing rather than weakening the canonical domain types. A clean rerun is still required.

## 2026-08-13 — M1 / WP1.1: first integrated validation

- Added the canonical domain/view-model boundary, 10-zone inventory, campaign HUD, full-screen WebGL stage, marker selection, semantic inventory, story/available/installed/inquiry/confirmation panels, focus/Escape behavior, local-only inquiry validation, responsive styling, reduced-motion behavior, and WebGL/static fallback structure.
- `pnpm typecheck`: exit `0` after the documented adapter fix.
- `pnpm lint`: exit `0`.
- `pnpm test --run`: exit `0`; 2 test files and 10 tests passed in 1.17 seconds. Coverage includes the campaign arithmetic/invariants/unsafe-URL rejection plus inquiry validation, clearing, and panel navigation.
- `pnpm build`: exit `0`; Vite 8.2.0 transformed 579 modules in 473 ms. CSS was 16.61 kB / 4.18 kB gzip; the eager main JavaScript was 1,197.20 kB / 330.97 kB gzip.
- The build emitted a chunk-size warning because the first pass imported the Three.js stage eagerly. React performance guidance and the M1 meaningful-shell budget require deferring that heavy client-only surface, so the 3D stage was changed to a `React.lazy` split point with an HTML loading state. A build rerun must confirm the shell reduction.

### Deferred-stage build rerun

- `pnpm build`: exit `0`; HTML/CSS remained 0.62 kB and 16.79 kB, while the initial application JavaScript fell from 1,197.20 kB / 330.97 kB gzip to 217.62 kB / 67.88 kB gzip.
- Three/R3F/Drei moved into a deferred `VehicleStage` chunk at 980.77 kB / 263.53 kB gzip. This preserves the meaningful HTML shell before 3D readiness and avoids making non-3D controls wait on the rendering stack.
- Vite still warned on the intentionally self-contained deferred stage's 500 kB default threshold. The build warning limit was scoped to 1,050 kB to reflect the measured architectural split, not to hide an eager-shell regression; the model remains a separate runtime asset under its own 10 MB budget.

## 2026-08-13 — M1 / WP1.1: Browser QA first pass

- Started the production preview at `http://127.0.0.1:4173/` and inspected it in the in-app Browser, not only through source/tests.
- At `1536 × 1024`, verified the first viewport, all 10 WebGL markers, exact title/counter/front-runner copy, available zone 07 panel, installed zone 03/ACR panel, and keyboard-focused panel headings.
- Verified the local inquiry path: empty submission showed all four exact validation messages and focused the first invalid field; fixture values advanced to `INQUIRY READY` with the explicit no-send/no-save/no-payment disclosure.
- At the mobile target, the Browser reported `390 × 844`, no horizontal document overflow, and a zone-07 bottom sheet at `390px` wide ending exactly at the viewport bottom.
- The responsive render retained the campaign arithmetic, story/claim actions, vehicle, markers, and disclosure. The desktop interaction rail and coordinate telemetry were correctly hidden.
- The first mobile story-transition check revealed two simultaneously visible controls with the same `Close panel` accessible name (the sheet close button and scrim), making the Browser locator ambiguous and the accessibility wording less precise. Renamed the scrim action to `Dismiss panel`; rebuild/reload and rerun are required.
- Browser console had no errors. Warnings were limited to upstream Three.js/R3F deprecations for `THREE.Clock` and `PCFSoftShadowMap`; these do not break the tested path, but remain a dependency-upgrade risk to track.

### Formatting gate failure

- Ran `pnpm format:check`; exit `1` because the initial command scanned both source/configuration and existing Markdown/lockfile artifacts that were not authored under a Prettier formatting contract. It reported 24 files, including durable documentation and generated `pnpm-lock.yaml`.
- Scoped the authoritative format command to application source and hand-authored root JS/TS/JSON/YAML configuration, while explicitly excluding Markdown and the generated lockfile. This avoids broad unrelated documentation churn and preserves incremental-edit rules. Ran formatting only after narrowing the scope; a clean check and full validation rerun are required.

### Formatting fix and full rerun

- `pnpm format`: exit `0`; formatted only the scoped application/configuration files.
- `pnpm format:check`: exit `0`; every matched file passed.
- `pnpm typecheck`: exit `0`.
- `pnpm lint`: exit `0`.
- `pnpm test --run`: exit `0`; 2 files / 10 tests passed in 1.59 seconds.
- `pnpm build`: exit `0`; 579 modules transformed in 413 ms. Initial application JavaScript remains 217.63 kB / 67.88 kB gzip and the deferred 3D stage remains 980.77 kB / 263.53 kB gzip, with no build warning.

### Browser QA continuation and minimum-width failure

- Rebuilt/restarted the production preview and verified the mobile story dialog after the scrim label fix: the two actions are now unambiguously named `Dismiss panel` and `Close panel`; exact Episode 0 copy rendered.
- At an explicit `320 × 720` minimum viewport, the browser reported horizontal overflow because the deliberately oversized mobile WebGL composition extends 14vw beyond both stage edges. The stage shell clipped the visual, but the root document still exposed that transformed width in its scroll geometry.
- Added root/body `overflow-x: clip` so the intentional cinematic crop cannot create horizontal page navigation. A final rebuild and 320px measurement are required.

### Minimum-width retry failure

- After the clip fix, the browser still exposed 15px of horizontal travel at the 320px outer viewport. Diagnosis showed the page's hard `min-width: 320px` was wider than the browser's 305px content viewport after its persistent 15px vertical scrollbar; the oversized canvas was no longer the remaining cause.
- Removed the root/body hard minimum width. The responsive system still targets 320px, but now it can fit a reduced content viewport without forcing horizontal travel. Final rebuild and scroll-position validation remain required.

## 2026-08-13 — M1 / WP1.1: downloaded-model integration clarification

- The owner correctly identified that the first browser QA render showed a rough procedural fallback rather than the downloaded Model X.
- That geometry existed only to validate WebGL, camera, grid, markers, and panels while the actual 72.3 MB / 1.18M-triangle COLLADA source was being optimized. It was not intended as the accepted vehicle and should not have looked like a finished state.
- Removed the procedural car. Until the derived GLB is present and explicitly enabled, the stage now truthfully displays `Optimizing the downloaded Model X` with the source triangle count instead of misrepresenting the fallback as the project vehicle.
- The actual conversion work continues from a disposable, hash-verified copy with badge, plate, and broken-image artifacts removed. The owner source remains untouched.

### Actual model published

- Published `public/models/model-x.glb`, derived from the owner's downloaded COLLADA model rather than generated fallback geometry.
- Exact size: `6,481,840` bytes; gzip `-9`: `4,526,253` bytes; SHA-256 `9c7c1542092c651c0c3971e5d309a3a4f0d2641a5d70e3339aaed58fa84e04ee`.
- The verified derivative contains 1,007,114 triangles, 123 gltfpack draws, 235 instances, 70 materials, and 70 meshes. Bounds are `3.418457 × 5.036621 × 2.215832 m`.
- Blender 5.2 re-import and four 1024px render views passed. Exterior badges, custom plates, broken image planes, separable steering-emblem pieces, and the detached brake artifact are absent.
- The original archive SHA-256 was rechecked unchanged: `460bbfa11d3698b237ce9e2f563e5ec355542958eadb054c78fc697029a6a7c8`.
- Removed the environment flag that kept the asset disabled; the production stage now loads this real derivative by default and retains the accessible failure fallback only for actual WebGL/model errors.

### Real-model calibration failure

- The first real-model browser render showed the correct open-door vehicle but confirmed that the converted neutral SketchUp materials were too dark under the original sparse scene lights.
- Added neutral hemisphere/key/fill light, ACES Filmic tone mapping, sRGB output, and selective paint/glass tuning while preserving the source materials elsewhere; moved the camera closer for the approved dominant-object composition.
- The first validation rerun stopped at lint because React's hook immutability rule correctly rejected mutating the renderer returned by `useThree()` inside an effect. Moved the color-space/tone-mapping configuration into the `Canvas` renderer initialization. Full validation and browser rerender remain required.

## 2026-08-13 — M1 / WP1.1: Sketchfab-quality, blue paint, and closed-door request

- The owner supplied a reference capture of the source model in Sketchfab's viewer and requested that the local presentation reach a comparable perceived quality rather than the overlit calibration render.
- Accepted rendering target: neutral charcoal studio, broad soft reflections, grounded contact shadow, readable body/trim/glass/interior separation, and a polished deep-blue campaign body finish.
- The reference is inspiration only; the project will not copy or ship the Sketchfab viewer chrome, screenshot, exact composition, manufacturer mark, or third-party assets.
- The owner also supplied `/Users/iftatbhuiyan/Downloads/source/Tesla+Model+X v3.zip` as a closed-door version. Read-only inspection recorded one 58,713,829-byte COLLADA file, SketchUp/inch/Z-up metadata, and archive SHA-256 `5f80404e076ecfd955b64c282495e13ffb4586e77d48b2c0c598d827aa81c94c`.
- The closed-door source entered the same disposable-copy, cleanup, optimization, and render-verification pipeline as the open-door model. A controlled `Doors open / Doors closed` UI will be added only after the closed derivative passes those gates.
- Updated `Prompt.md`, `Plan.md`, and `docs/AssetRegister.md` so the rendering and two-view requirement is durable.

## 2026-08-13 — M1 / WP1.1: blue studio and open/closed vehicle evidence pack

- Preserved the owner-supplied Sketchfab viewer capture as the private quality reference `design/references/model-quality/sketchfab-open-door-studio.png` (`2824 × 1646`, SHA-256 `2d87ed47a2478c50edbf5870c44165c03cc36e1dfb582c7685a9c37ce1720321`) and updated `Prompt.md` plus `docs/AssetRegister.md` to point at the durable copy.
- Replaced the flat overlit scene treatment with a charcoal studio environment, local Lightformer reflections, neutral key/fill lighting, ACES/sRGB output, one-frame contact shadows, and demand rendering. No remote HDRI, texture, logo, or viewer asset was added.
- Browser material isolation corrected the original paint selector: the open model uses `BODY1`, `Matte__FF000000`, and the small rear `Color_A05` patch; the closed model uses `Color_M08` on its largest exterior mesh, `Color_M00` on the hood, and exact `Matte__FFFFFFFF_` on a separate `mesh_0_4` exterior primitive whose missing GLB base color otherwise defaults to white in Three.js. Restricting the shared `Color_M08` material to the primary body mesh keeps smaller wheel instances in their source finish, while the exact white-default primitive is painted without matching the similarly named interior or wheel materials. Paint now uses one deep-blue physical clearcoat material while glass, trim, tire, wheel, seat, dash, and carpet treatments remain separate.
- Published owner-derived derivatives after source/final/identity checks: `public/models/model-x.glb` is `6,485,744` bytes (SHA-256 `e855fc23b52f313587131975c55e00d5c5749791fb40aea673a4f521e91205cf`) and `public/models/model-x-closed.glb` is `5,832,596` bytes (SHA-256 `fead796d980c206ac0d642e3b2b9d68c5a84933afd4a47250f0cfa952e7248e7`). Both pass the 10 MB per-view M1 budget. Full commands, source custody, cleanup IDs, metrics, material isolation, and rendered evidence are in `docs/ModelPipeline.md` and `docs/evidence/model-x/`.
- Added the tested, controlled `Doors open / Doors closed` segmented control. It uses native buttons, an explicit `Vehicle view` group label, `aria-pressed`, 48px mobile targets, and no duplicate callback for the already-selected option. Each optimized view is preloaded and safely supersedes the other through Suspense.
- Desktop Browser QA at `1536 × 1024` confirmed both views load without the static fallback; the selected toggle state changes correctly; blue paint, dark trim, readable glass/interior, retained OEM camera insert, and ground shadow render; and the document has no horizontal overflow.
- Responsive Browser QA at `390 × 844` and `320 × 720` found an initial title/control overlap. Moved Claim and Vehicle View into a row after Start the Story and added reduced-transparency handling. Reruns measured a 48px claim control, a 56px view group, no title overlap, and `scrollWidth === clientWidth` with `scrollX === 0` at both widths.
- Final validation: `pnpm format:check`, `pnpm typecheck`, `pnpm lint`, and `git diff --check` exit `0`; `pnpm test --run` exits `0` with 3 files / 11 tests; `pnpm build` exits `0` with eager application JavaScript `218.13 kB / 68.04 kB gzip`, deferred vehicle stage `1,038.84 kB / 283.80 kB gzip`, CSS `19.17 kB / 4.59 kB gzip`, and both GLBs separate from the JavaScript bundles.
- Browser console produced no errors. Remaining warnings are upstream Three/R3F deprecations for `THREE.Clock` and `PCFSoftShadowMap`; they are recorded dependency-upgrade risks and did not break the tested path.
- Final visual debugging identified and recolored the closed model's exact white-default exterior surface, then moved the per-mesh `Color_M08` override ahead of the shared-material cache so traversal order cannot leak body paint onto wheels or leave the body untuned. The hood response remains softened (`Color_M00` and its source-colored backing: roughness `0.48`, clearcoat `0.65`, clearcoat roughness `0.30`, environment intensity `0.45`) under a narrowed cool key at `0.92` exposure.
- Remaining launch gate: preserve exact license/version and attribution evidence for both supplied revisions before any public production release. The models remain creative visualizations, not physical wrap templates.

## 2026-08-13 — M1 / WP1.1: rotation-artifact investigation

- The owner reported angle-dependent rendering corruption in the owner-derived open-door model and supplied three close-up browser captures covering the front lower bumper, windshield/cowl edge, and open rear interior/seat area.
- The visible symptoms include jagged black/silver fragments and rapidly changing overlapping surfaces during orbit. Treat this as an unresolved asset/rendering defect; do not accept the open-view visual gate until the exact geometry or renderer cause is isolated and the three reported zones are rechecked through rotation.
- Investigation scope is limited to the open GLB pipeline and scene material/depth behavior. Preserve both owner source archives unchanged, avoid broad mesh deletion or material hiding, and validate any fix at multiple orbit angles plus the existing open/closed, desktop/mobile, test, type, lint, and build gates.
- Exact world-space triangle analysis confirmed `mesh_0_8 / Matte__FF000000` was a monolithic duplicate layer: `181,516` triangles overlapped the union of dedicated exterior/interior primitives and `3,466` additional unmatched triangles were internal duplicates. The separate `mesh_0_3 / __Translucent_Glass_Gray_2` windshield primitive was a complete `645`-triangle subset of the retained glass shell.
- Rebuilt the owner-derived open asset rather than hiding its catch-all mesh: retained `121,448` unique needed triangles, removed `184,982` proven catch-all duplicates and the redundant windshield, then re-exported/optimized without geometric decimation. The published open GLB is `5,062,048` bytes, SHA-256 `8f584bd1399b34148c429f283798f401e25576855be7a98e9c2ccd473d97f977`, with `821,664` gltfpack triangles, `122` draws, `234` instances, and `69` materials. Bounds remain `3.418457 × 5.036621 × 2.215832 m`; post-check found zero remaining exact catch-all overlaps or internal duplicate keys.
- Five-view re-import evidence passed, followed by Browser orbit checks at the default view and three additional major angles. The previously reported bumper/cowl/interior surfaces no longer pop, swap, or break apart with camera movement. Remaining lower-bumper patchwork stayed fixed to its fascia pieces and was isolated as source material/normal quality, not continuing z-fighting.
- Tuned only the four exact open lower-fascia materials (`Color_2`, `aaa1`, `Matte__FF7D7D7D_`, and `Matte__73000000_`) into a cohesive dark grille finish. Reduced the angle-dependent white glass flash by rendering the physical glass front side only with a dark `#091522` tint, roughness `0.30`, transmission `0.16`, opacity `0.88`, and environment intensity `0.30`, while retaining `depthWrite: false` for correct cabin visibility.
- Re-profiled the retained cleaned `Matte__FF000000` surface after deduplication: `53.88%` of its area is cabin, including `24.48%` rear-seat core and `17.11%` front-seat core, while obvious hood/door/fender/rear-quarter paint residue totals under `6%`. Removed it from the blue paint selector and assigned a dark neutral structural finish, leaving dedicated `BODY1` plus the small `Color_A05` patch as the open-view blue body paint.

## 2026-08-13 — M1 / WP1.1: owner-requested light studio, interior, and attribution pass

- Started a scoped visual/material pass after the owner requested a white/cream interior, a light-mode site and vehicle studio, correction of closed-view gray/light/wheel surfaces, and a discoverable model-credit page.
- The owner also identified that the current numbered placement markers use provisional world-space anchors rather than body-surface attachment data. They are prototype visualization aids, not real inventory, and will be removed from the visible vehicle until a later placement system binds zones to verified body panels or decal/UV coordinates.
- Preserve both owner downloads and the valid vehicle geometry. Do not replace the optimized derivatives with the raw `58–72 MB` COLLADA files: the sources contain effectively no production texture set, and the open source includes the proven overlapping geometry that caused the prior orbit corruption. The goal is selective material/lighting repair, not a replacement model.
- Acceptance for this pass: both vehicle views render in a light studio; visible upholstery is cream/white while dash, carpet, tires, glass, and trim remain semantically separate; closed lights and gray islands are classified rather than broadly recolored; wheel finish has stronger visual weight; provisional markers are absent; Credits identifies the creator, original model, source, exact license, material changes, and non-affiliation status; focused and full automated checks plus desktop/mobile Browser QA pass.
- The owner supplied Sketchfab-native browser formats at `/Users/iftatbhuiyan/Downloads/tesla_model_x_part_1.glb` and `tesla_model_x_part_2.glb`. Part 1 is closed-door (`31,210,984` bytes, SHA-256 `6134208b...`, 846,152 rendered triangles, 60 materials, no images/textures); Part 2 is open-door (`43,295,028` bytes, SHA-256 `2ac21a77...`, 1,175,282 rendered triangles, 85 materials, one 256px charcoal/carpet texture only). Both embed the artist, original source URL, and `CC-BY-4.0` metadata.
- Comparison proved the native GLBs are better pipeline masters but unsafe direct replacements. Source Part 2 preserves correct normals on `Color_2`, `aaa1`, and `Matte__FF7D7D7D`, while the older COLLADA derivative inverted or degenerated those fascia faces. However, native Part 2 also contains 307,519 catch-all triangle occurrences overlapping dedicated primitives plus a 645-triangle duplicate windshield, and both raw files exceed the 10 MB budget and retain unapproved marks/line geometry. Started a fresh disposable cleanup/optimization pipeline from the owner GLBs; originals remain untouched.
- Confirmed the user-visible seat/light issue is not a loader omission. Part 1 has zero images/textures; Part 2's only texture is a tiny charcoal noise used by carpet/wheel material. Upholstery, lamps, paint, and glass depend on geometry, PBR factors, and viewer lighting. Exact selective targets are main seats `b_fabric__spec`, seat trim `g_seat__spec`, headliner `alcantara__spec`, closed glass `alck6__spec`, front lamps `vehiclelights1`/`vehiclelights128` plus flash reflector materials, and closed tires/rims `material_44`/`Snow_1` plus their exact wheel layers.
- Implemented the truthful no-inventory state at the render layer: removed numbered WebGL buttons, coordinate telemetry, Claim action, fixture progress/leader output, and the accessible fixture inventory list from the public page. The campaign now says `Placement map in development` and includes a project-status section explaining that real spots/prices/coordinates will appear only after physical measurement and surface binding.
- Added hash-routed campaign/Credits navigation without a router dependency. Credits identifies both Part 1 and Part 2, the creator and source links, CC BY 4.0, material changes, prototype status, and non-affiliation. The first formatting check on the new component files reported two files; Prettier formatted only those files and the rerun passed. Focused Credits tests and the full 13-test suite passed at that checkpoint, as did typecheck, lint, build, formatting, and diff check.
- The first focused public-state integration-test run failed two assertions: the visually stacked `<h1>` spans did not expose a reliably spaced accessible name in jsdom, and the failed first test left a second rendered root because this Vitest setup did not install an explicit Testing Library cleanup hook. No product regression was accepted. Add an explicit H1 accessible name and per-test cleanup, then rerun the focused test before broader validation.
- Added `aria-label="The Million Dollar Model X"` to the visually stacked campaign heading and explicit per-test cleanup. `pnpm test --run src/App.test.tsx` then exited `0` with 1 file / 2 tests, covering the truthful no-inventory state plus Credits hash navigation/title/focus return.

### Light-shell integration and responsive evidence

- Implemented a contrast-checked OKLCH light theme across the stage shell, controls, panel, forms, project status, Credits, footer, focus states, and reduced-transparency states. The Three scene now uses a matching `#f4f7fb` background/fog, neutral white/cool-blue lightformers, softer contact shadow, and retained deep-blue paint.
- Added selective cream physical materials for exact seat upholstery `b_fabric__spec`, seat trim `g_seat__spec`, and headliner `alcantara__spec`; retained dark dash, carpet, structural fabric, glass, trim, and tires. Added targeted wheel, pillar, lamp, rotor, and caliper policies instead of broad car recoloring.
- Browser QA at `1536 × 1024` measured no horizontal overflow (`scrollWidth === clientWidth`), zero `.vehicle-mark`, zero fixture zone items, zero Claim controls, a separate 48px view toggle, and a non-overlapping campaign HUD/story control. The current served open asset still exposes conversion-damaged white/black door and cowl surfaces, so model visual acceptance remains blocked pending the native-GLB rebase.
- Browser QA at `390 × 844` and `320 × 720` measured no horizontal overflow, a 48px story control, a 56px vehicle-view group, no title/control overlap, and no provisional marker controls. The mobile story sheet ends exactly at the viewport bottom, exposes one dialog, locks body scroll, and distinguishes `Dismiss panel` from `Close panel`.
- Direct `#credits` loading renders one main landmark, sets `Credits · Million Dollar Model X`, focuses the H1, exposes both exact Sketchfab source links and the CC BY 4.0 link, and has no horizontal overflow at 390px. Returning through `Back to campaign` restores the campaign title and focus. Browser console errors are empty; known Three.js `Clock` and `PCFSoftShadowMap` deprecation warnings remain.

### Material-contract failure and correction

- The first generalized native/legacy material matcher used punctuation stripping. Review caught a real collision: legacy `Matte__FFFFFFFF_` is an exterior surface, while `Matte__FFFFFFFF` is a separate small detail; the native revision uses its own suffix scheme. Replaced broad normalization with an explicit audited alias table and added a collision regression test.
- Corrected the lamp semantic map using model-space bounds: `vehiclelights2/3/4`, `Color_B06`, and translucent lens surfaces `_4/_5` are front-light geometry; `vehiclelights1/128`, flash reflectors, and lens surfaces `_1/_3` are rear geometry. This prevents the former red-headlight override.
- Added 26 focused policy checks spanning native and legacy seat, headliner, glass, light, tire, wheel, rotor, caliper, carpet, paint, and collision names. `pnpm test --run src/domain/vehicleMaterials.test.ts`, `pnpm typecheck`, and `pnpm lint` exit `0` under the current Node 25 shell, with only the documented package-engine warning because production is pinned to Node `22.22.2`.
- Added generated-material cleanup on vehicle-view replacement/unmount. Only locally owned tuned materials are disposed; shared `useGLTF` geometries, source materials, and textures remain in the loader cache. The closed `Color_M08` body selector is still revision-sensitive and must be replaced by the final native pipeline's explicit body-material contract before visual acceptance.
- Broad validation reached 6 test files / 46 passing tests and a successful Vite production build, then stopped at `pnpm format:check`: Prettier reported only `src/App.test.tsx`. No product or asset failure was hidden; format only that test file, then rerun the complete gate.

### Owner rejection of interim light render

- The owner correctly rejected the interim browser render. The large gray trapezoid was an overly hard contact shadow against the high-key scene, while scratchy gray/white cowl, door-shell, sill, and roof pieces remained conversion damage in the still-served COLLADA derivative. This screenshot does not pass visual acceptance and must not be presented as a finished light-theme result.
- Softened the contact shadow from opacity `0.36` / blur `2.6` / `#293646` to `0.20` / `4.2` / `#667180`, removed the decorative light-stage radial washes and line shadows, and moved the canvas off pure white to a pale blue-gray `#e9eef5`. These changes reduce the gray-slab effect but do not—and are not claimed to—repair the damaged mesh surfaces.
- Native Part 1/Part 2 remain the blocking production fix. Direct normalized native candidates already render without the scratchy conversion damage and compress to `6,427,464` bytes closed / `7,982,044` bytes open. Publication remains gated on exact, non-destructive open-overlap cleanup plus multi-view re-import evidence; if that assertion cannot reconcile, use the clean direct-native candidate temporarily rather than over-delete geometry or keep claiming the rejected derivative is acceptable.
- After the shadow/studio adjustment, `pnpm typecheck`, `pnpm lint`, 6 files / 46 tests, `pnpm build`, `pnpm format:check`, and `git diff --check` all exit `0`. Production output is CSS `25.14 kB / 5.76 kB gzip`, application JS `220.65 kB / 68.83 kB gzip`, and deferred stage JS `1,041.12 kB / 284.17 kB gzip`.
- The first native open material-policy expansion stopped in its focused test: broad `Matte__FFFFFFFF` trim classification collided with the deliberately preserved closed legacy detail assertion (`expected default`, received `trim`). Scope the pale native structural aliases to the open view rather than weakening the collision test, then rerun the complete gate.
- A read-only Node/Three material probe failed before producing data because GLTFLoader's image path requires the browser `self` global (`ReferenceError: self is not defined`). No model or source file changed. Use the in-browser loaded scene or a GLB JSON/Blender report instead of weakening runtime assumptions for this diagnostic.

### Seamless-white studio correction

- The owner clarified that the desired space is a Sketchfab-like white void: one continuous white color above and below, no visible ground rectangle or horizon, and only a soft vehicle shadow communicating contact. The gray slab was explicitly rejected.
- Removed Drei's finite `ContactShadows` receiver, which visibly composited as a gray rectangular plane under the bright background. Replaced it with a 200 × 200 transparent `ShadowMaterial` receiver sharing the pure-white canvas/page background; configured the existing key light's shadow camera and 2048px map so only the translucent cast shadow is visible.
- Set the page stage token and Three background/fog to pure white. Browser rendering now shows a continuous white field with no floor edge, horizon, or colored slab and a low-opacity shadow under the tires/body.
- Validation after the seamless-studio change: `pnpm typecheck`, `pnpm lint`, 6 files / 47 tests, `pnpm build`, `pnpm format:check`, and `git diff --check` exit `0`. The deferred stage bundle also falls from roughly `1,041.29 kB` to `1,037.59 kB` after removing the contact-shadow helper from the chunk.

### Native-asset final integration and responsive framing follow-up

- Started a final browser acceptance pass against the corrected native open/closed derivatives and the seamless-white studio. A tall desktop viewport exposed that the fixed 30-degree camera framing could clip the open model's nose even though the scene itself was clean.
- Scope this follow-up to responsive camera projection and removal of the obsolete closed `Color_M08` largest-mesh paint heuristic. The native pipeline documents `Color_M08` as mixed fallback geometry, so runtime must not recolor that entire consolidated slot.
- Acceptance: both native views stay fully visible at landscape, tall-desktop, and mobile aspect ratios; the background remains a single uninterrupted white field with a soft shadow only; `Color_M08` remains on its source/fallback policy; focused and broad validation plus multi-angle browser checks pass.

#### Evidence and result

- Published the corrected native-source derivatives and rechecked them in place. Open `public/models/model-x.glb` is `6,006,492` bytes, SHA-256 `98e7139600cbb32b114f07cd6ca16072014537da57367ed18d6220ff5072071a`; closed `public/models/model-x-closed.glb` is `6,897,912` bytes, SHA-256 `09a2c47e2f281eb37e19242caa99fa1d861cc66f18fb27231c47d5b8286671f6`. Both remain below the 10 MB per-view budget. The original owner GLBs remain hash-unchanged.
- Removed the obsolete runtime largest-mesh `Color_M08` recolor. The final closed asset consolidates that name into mixed body/wheel/fallback geometry, so it now follows its documented default/source policy instead of being misrepresented as semantic body-only paint. Exact proven paint roles remain separate.
- Wrapped the normalized vehicle in view-keyed Drei bounds with an owner-reviewed `0.9` fit margin. Keying the bounds forces a fresh fit when the preloaded open/closed child changes; omitting Bounds clipping preserves the declared OrbitControls `maxDistance={11}` instead of silently expanding it. The full open and closed silhouettes remain visible at `1536 × 1024`, a tall desktop viewport, and `390 × 844`, including a cached open → closed → open switch sequence.
- Browser orbit checks covered the default open angle plus closed front, opposite-side three-quarter, and rear three-quarter views. The body, windshield/cowl, interior, wheels, and roof remained spatially stable with no reappearance of the reported gray fragment swapping or z-fighting. The single white field and soft cast shadow remain continuous at every checked angle.
- Browser metrics at `1536 × 1024`: document `scrollWidth === clientWidth` (`1521` CSS px after scrollbar), zero `.vehicle-mark`, and zero fixture `.zone-list-item`. At `390 × 844`: `scrollWidth === clientWidth` (`375` CSS px after scrollbar), one WebGL canvas, and zero provisional markers. Durable screenshots are under `docs/evidence/ui/light-studio/`.
- Final broad validation exits `0`: `pnpm typecheck`, `pnpm lint`, `pnpm test --run` (6 files / 47 tests), `pnpm build`, `pnpm format:check`, and `git diff --check`. Production output is CSS `24.88 kB / 5.68 kB gzip`, application JS `220.77 kB / 68.83 kB gzip`, and deferred vehicle-stage JS `1,041.69 kB / 284.67 kB gzip`.
- Browser logs contain no error-level messages. The only current runtime warnings are the already-recorded upstream Three.js deprecations for `THREE.Clock` and `PCFSoftShadowMap`; a context-lost log occurred only when Browser QA deliberately reset the emulated viewport and re-created WebGL.
- Validation ran in the ambient Node `25.8.0` shell and therefore emitted the expected engine warning. The production toolchain remains pinned to the supported Node `22.22.2` contract in `.nvmrc`/`package.json`; no dependency or lockfile change was made for this follow-up.
- The current Browser binding exposes layout, rendered interaction, screenshots, and console logs but not page `requestAnimationFrame`/Performance APIs, so it cannot produce an honest FPS number. A one-second mobile orbit completed and settled without an interaction error, but the Plan's numeric minimum-mobile 30 FPS budget remains a separate physical-device/profile measurement gate; do not infer FPS from the emulated layout run.
- Final evidence hygiene labels the two earlier `exact-overlap-*.json` records as superseded COLLADA-derivative history, adds each published native SHA-256 directly to the current Blender re-import JSON, and removes the unused speculative `mdx_closed_body_paint` policy alias.
- The first complete gate after that alias removal passed typecheck, lint, 6 files / 46 tests, and build, then stopped at `pnpm format:check` because Prettier reported only `src/domain/vehicleMaterials.ts`. No functional failure was hidden; format that one file and rerun the full gate before completion.
- Ran Prettier on only `src/domain/vehicleMaterials.ts`, then reran the complete gate. `pnpm typecheck`, `pnpm lint`, `pnpm test --run` (6 files / 46 tests), `pnpm build`, `pnpm format:check`, and `git diff --check` all exit `0`. Final deferred vehicle-stage output is `1,041.66 kB / 284.66 kB gzip`.

### Native-GLB rebase published

- Rebased both derivatives from the owner-supplied Sketchfab-native GLBs rather than the damaged COLLADA-derived exports. Preserved originals were re-hashed unchanged: open Part 2 is `43,295,028` bytes / SHA-256 `2ac21a77a162bfda4cb95aaddba7d6c221c72d4a6be100ad81214a8a0103bfa6`; closed Part 1 is `31,210,984` bytes / SHA-256 `6134208bfc34e2be7dada0b328167de020f30b77d9522900b343e96953744024`.
- Used disposable DAE/USDC hierarchy copies only as a semantic map, then matched identity nodes into native geometry by winding-insensitive world-space triangle keys at `0.00015 m`. Open asserted all `539/539` unique identity keys; closed asserted `557/557`. Removed the exact manufacturer exterior/steering geometry, open custom plate materials, open broken image plane, all line primitives, and the proven 645-triangle redundant windshield. Added the audited material-matched 960-triangle neutral hub cover.
- The first attempted material-only open dedupe was rejected because native material consolidation made the legacy counts mathematically impossible. The accepted native-specific repair begins with 315,018 remaining black triangles, removes 299,464 occurrences whose keys remain covered by non-black geometry plus 4,437 internal repeats, and retains 11,117 unique black keys. Hard assertions prove dropped-key coverage, retained-key uniqueness, zero retained black/non-black overlap, exact accounting, and unchanged bounds.
- The first closed neutral-insert render exposed a cached-transform oval through the windshield. Publication stopped; an explicit view-layer update was added before bounds/export, both assets were rebuilt, and both corrected six-view sets were re-rendered. No rejected hash was retained as the final public asset.
- Published corrected open `public/models/model-x.glb`: `6,006,492` bytes; gzip `-9` `3,750,079`; SHA-256 `98e7139600cbb32b114f07cd6ca16072014537da57367ed18d6220ff5072071a`; 862,334 re-imported triangles; 69 draws/materials; one embedded 256 px charcoal/carpet image; bounds `3.418457 × 5.036621 × 2.215820 m`.
- Published corrected closed `public/models/model-x-closed.glb`: `6,897,912` bytes; gzip `-9` `4,586,676`; SHA-256 `09a2c47e2f281eb37e19242caa99fa1d861cc66f18fb27231c47d5b8286671f6`; 845,917 re-imported triangles; 59 draws/materials; zero images; bounds `2.271240 × 5.036621 × 1.671753 m`.
- Six-view evidence for each derivative covers front, rear, side, front three-quarter, rear three-quarter, and cockpit under `docs/evidence/model-x/open/` and `docs/evidence/model-x/closed/`. The corrected native renders preserve clean door/cowl/roof normals, glass, lamps, installed wheels, interior, silhouette, and the requested open/closed state without the prior scratchy white/gray conversion damage or visible dedupe holes.
- Material contract: both files retain exact cream selectors `d_fabric__spec`, `alcantara__spec`, `b_fabric__spec`, and `g_seat__spec`; closed also retains `alck6__spec`. Open retains translucent lens materials `_1`, `_3`, `_4`, and `_5`; only redundant `_2` is absent. Closed `Color_M08` remains a mixed six-object catch-all spanning body plus wheel/fallback geometry, so the pipeline intentionally did not guess or rename it as `mdx_closed_body_paint`; runtime must keep it dark/fallback until face-level semantic isolation is validated.
- Exact tools/commands, source custody, hashes, assertions, material guidance, and evidence paths are consolidated in `docs/ModelPipeline.md`; asset status and attribution remain in `docs/AssetRegister.md`. Browser orbit/material QA and full application validation remain application-level gates.

## 2026-08-13 — M1 / WP1.1: stage disclosure removal

- The owner selected the lower-left stage disclosure (`Independent owner project. Not affiliated with Tesla or Carvana.`) in the in-app Browser and requested its removal.
- Removed that first-viewport paragraph, the unused `Disclosure` component export/import, and its desktop/mobile CSS. The separate footer identity plus full Credits/trademark notice remain available; no model, campaign copy, or source-attribution record changed.

## 2026-08-13 — M1 / WP1.1: cream upholstery and clear open-headlamp correction started

- The owner asked for the currently black open-view seats to become warm white/cream and for the washed-out open headlights to read as clear lenses with visible internal detail, closer to the accepted closed-view appearance.
- Acceptance for this scoped pass: recolor only verified upholstery surfaces; preserve dark dash, carpet, belts, seat hardware, and structural trim; correct only verified front-lamp layers; retain the closed-view appearance; and validate both vehicle modes while orbiting at desktop and mobile sizes.
- The owner added the rear lamps to the same pass after comparing the flat in-app red treatment with the layered, emissive Sketchfab final render. Extend acceptance to a vivid but controlled red emitter behind preserved lens/reflector detail; avoid a solid-red blanket override and avoid global bloom that would wash the white studio or body highlights.

### Material correction evidence and result

- Corrected the misleading native-material contract: open `WINDOW` (51,214 triangles) and closed `alck6__spec` (51,143 triangles) are opaque mixed interior shells containing the visible seat faces, door cards, dash/steering surfaces, and related cabin pieces; they are not glazing. Reclassified both as cream interior surfaces. Kept only `lob_steklo__spec` as actual window glass. The verified dark `d_fabric__spec` belts/aperture structure, carpet, tires, and exterior trim remain on their separate dark policies.
- Changed the primary cream from `#e6dfd2` to the slightly lighter warm ivory `#eee5d6`, with `#625b50` at low `0.2` emissive intensity to simulate missing indirect cabin bounce without making the upholstery glow. Edge-detail cream moved from `#ded7ca` to `#e4dacb` with a lower `0.12` shadow fill.
- Split the front headlamp stack into clear non-emissive outer lenses, bright DRL/lower emitters, and a dark internal `vehiclelights4` reflector. Open `_4/_5` lenses now use 0.82 transmission / 0.24 opacity / no emission; `Color_B06`, `vehiclelights3`, and closed `vehiclelights2` retain restrained cool emission instead of the former common opaque white material.
- Split the rear stack into a smoked non-emissive outer cover, a transparent ruby lens, neutral flash/reflector detail, and separate inner emitters. Corrected open `Color_A05` from an erroneous blue body-paint role to the high center brake strip; closed `Color_A05_1` receives the corresponding brake-strip role. Dedicated red reflectors keep their authored non-emissive materials. Selective bloom remains intentionally deferred because the final GLBs consolidate lamp materials into the car mesh, the white studio would bloom body highlights, and no post-processing dependency is installed.
- Removed the selected first-viewport disclosure and added an App regression assertion proving the Tesla/Carvana sentence is absent from the campaign view. Artist attribution, the footer identity, and full Credits/trademark notice remain.
- Focused validation passed after the corrections: `pnpm typecheck`, `pnpm lint`, and `pnpm test --run src/App.test.tsx src/domain/vehicleMaterials.test.ts` (2 files / 42 tests), followed by `pnpm build`. Production output is CSS `24.65 kB / 5.63 kB gzip`, app JS `220.59 kB / 68.79 kB gzip`, and deferred vehicle-stage JS `1,042.87 kB / 284.97 kB gzip`.
- In-app Browser validation reloaded the production preview, proved the disclosure absent, rendered the cream open cabin and the closed view, switched open → closed through the native control, and reported zero error-level console messages. The only warnings remain the already-recorded upstream Three.js `Clock` and `PCFSoftShadowMap` deprecations.
- Remaining model limitation: the source groups seats, door cards, dash, steering, and a few rails into one material primitive per vehicle view. The current cream-cabin treatment therefore colors that authored interior family together. A seat-only/dark-steering separation requires a future source-pipeline component split; no unsafe centroid or bounding-box deletion was attempted in this pass.
- Validation used ambient Node `25.8.0` and emitted the expected engine warning. The production contract remains the pinned Node `22.22.2`; no dependency, lockfile, or public GLB changed.

## 2026-08-13 — M1 / WP1.1: reflective glazing correction started

- The owner compared both current vehicle views with the Sketchfab final-render references and reported that the windshield, roof, and side glazing read as absent because they lack strong, shaped reflections.
- Scope this pass to the exact authored glazing primitives and the existing real-time studio environment. Acceptance: both open and closed views show deliberate glass reflections and readable pane boundaries; the cream cabin remains visible; the seamless white void remains unchanged; no broad interior-shell remapping, global bloom, new dependency, or public GLB replacement is introduced.

### Reflective glazing evidence and result

- Audited both final GLBs and confirmed the only true cabin-glass material is `lob_steklo__spec`: open primitive 17 has 759 triangles and closed primitive 3 has 1,674. Each material combines the windshield, panoramic canopy/roof, rear hatch glass, front-side panes, and small rear-quarter glazing; the authored model does not provide separate per-panel runtime materials. The open source also omits full raised falcon-door side-window panes.
- Found the main open-view failure in the prior geometry cleanup: removed `Translucent_Glass_Gray_2` contained the 645 outward-facing counterparts to the remaining inward-facing canopy faces. With runtime `FrontSide`, most exterior glass and its reflections were culled. Kept the public GLB unchanged and applied the safe view-specific correction: open glass uses `DoubleSide`; closed keeps `FrontSide` because it retains its outward/reverse face pairs.
- Replaced the near-opaque flat glass (`#091522`, roughness `0.3`, transmission `0.16`, opacity `0.88`, environment intensity `0.3`) with cool reflective glazing (`#223242`, roughness `0.14`, transmission `0.54`, opacity `0.46`, environment intensity `0.9`, clearcoat `1`, clearcoat roughness `0.04`, full pale specular response). Cream upholstery stays visible through the panes while windshield/roof boundaries now read against the white void.
- Added two environment-only reflection cards: a narrow pale card (`#f4f8ff`) for shaped windshield/canopy highlights and a low-luminance blue-charcoal card (`#233247`) for contrast. They remain invisible as scene geometry and do not change the white background or shadow receiver. The existing cool rim card increased from intensity `1` to `1.25`.
- Focused validation passed: `pnpm typecheck`, `pnpm lint`, `pnpm test --run src/domain/vehicleMaterials.test.ts` (1 file / 40 tests before the final open-view contract assertion), and `pnpm build`. In-app Browser comparison showed the former flat/missing open canopy gaining visible highlight bands and pane boundaries; the closed windshield, side glass, and roof show the same shaped response. The open → closed control interaction passed, no framework overlay appeared, and no error-level console messages were reported. Known Three.js deprecation warnings remain unchanged.
- Rollback remains localized: revert the glass material parameters, remove the two added Lightformers, and return the open side to `FrontSide`. A future pipeline-quality repair may restore outward-facing open canopy triangles, but no model replacement is required for the accepted runtime presentation.
- Final broad validation exits `0`: `pnpm test --run` (6 files / 56 tests), `pnpm typecheck`, `pnpm lint`, `pnpm build`, `pnpm format:check`, and `git diff --check`. Final production output is CSS `24.65 kB / 5.63 kB gzip`, application JS `220.59 kB / 68.79 kB gzip`, and deferred vehicle-stage JS `1,043.17 kB / 285.05 kB gzip`.

## 2026-08-13 — M1 / WP1.2: local Placement Studio proposal prototype started

- The owner requested a sponsor-facing applicator where a visitor can preview the Model X, add local image/icon artwork or branding text, move and resize placements, undo or delete changes, compare occupied space, and see a live estimated price.
- Scope this first version to an explicit local-only proposal workflow. Artwork must remain in the browser and must not be uploaded, persisted, published, emailed, paid for, or attached to public inventory. The preview must not imply that a screen coordinate is a measured body-panel, UV, print, or installation coordinate.
- Duration decision after reconciling the owner request with `docs/CampaignModel.md`: use one fixed 12-month Season 1 proposal term instead of a term selector. This keeps occupied size as the clear price variable and avoids renewal/availability ambiguity in the finite million-dollar inventory; the launch outside end date remains undecided. Physical dimensions, panel eligibility, production cost, and all prices remain estimates until the delivered vehicle is measured and a qualified installer approves the final artwork and material.
- Acceptance for this work package: a discoverable hash route; local image and text placement creation; pointer and keyboard movement; size controls with a practical minimum; selection, undo, delete, and clear actions; a visible fixed 12-month proposal term; live dimension/area/price estimates; truthful privacy and physical-production disclaimers; responsive accessible UI; focused model/component tests; broad typecheck, lint, test, build, formatting, and rendered Browser QA.
- Rollback/stop conditions: no external request, storage, checkout, public submission, unreviewed live artwork, or asserted physical placement map may be introduced. If the current consolidated GLB cannot support reliable surface decals, retain orbit/zoom for visual inspection, limit editing to clearly labeled concept-only panel/view adapters, and defer measured 3D projection to the physical-inventory milestone.
- The owner clarified the publication rule during implementation: Studio edits remain private drafts; once an owner/installer workflow explicitly accepts a placement, the approved panel-local record must feed the main campaign vehicle so the branding appears on that car model. M1 will preserve this data boundary without exposing a public self-approval control or pretending that unmeasured model coordinates are production-ready.
- Baseline integration check before completing the route work: `PATH=/Users/iftatbhuiyan/.nvm/versions/node/v22.22.2/bin:$PATH pnpm typecheck` failed because `App.tsx` still imported `CREDITS_HASH` from `CreditsPage.tsx` and `SitePage` from `SiteFooter.tsx` after those route contracts moved into `src/routes.ts`. This is an expected intermediate integration failure; the next scoped edit moves `App.tsx` to the shared route module and reruns the check.
- Social/contact component validation: the first focused test run found duplicate email links because the repository test setup does not automatically clean the rendered DOM between cases. The focused test added explicit Testing Library cleanup in `afterEach`; the rerun passed 2/2, along with scoped ESLint, Prettier, and TypeScript checks. Full typecheck remained blocked only by the route-integration failure recorded above.

### Social/contact rail added to the WP1.2 scope

- The owner selected the campaign's vehicle-view control in the in-app Browser and requested a social/contact rail immediately to its left.
- Approved destinations: TikTok `https://www.tiktok.com/@iftat_`, Instagram `https://www.instagram.com/iftatbhuiyan/`, X `https://x.com/IftatBhuiyan`, and email `mailto:iftatbhuiyan100@gmail.com`.
- Acceptance: compact native links with accurate accessible names, safe external-link attributes, a direct email action, no third-party embeds/tracking, no overlap with the title or view switch at desktop/mobile layouts, focused component tests, and rendered Browser interaction evidence.

## 2026-08-13 — M1 / WP1.2: orbitable Placement Studio interaction correction started

- The owner rejected the Studio's fixed vehicle view. The Studio must let a visitor drag to orbit and scroll or pinch to zoom the Model X with the same primary camera affordances already available on the main campaign stage, so the visitor can inspect front, side, rear, and three-quarter angles before choosing a conceptual location.
- Resolve the gesture conflict with two explicit controls: **Move car** assigns drag and zoom gestures to the 3D camera; **Move branding** holds the camera stable and assigns pointer/keyboard gestures to selecting, moving, resizing, nudging, deleting, and undoing a mark. The active mode and its instructions must be exposed visually and programmatically, and changing modes must preserve both camera framing and the in-memory draft.
- Preserve the existing publication boundary: Studio work remains a private draft. Only a later trusted owner/installer review record with explicit accepted status is eligible to feed the main campaign renderer; draft, submitted/pending, rejected, or malformed records remain unpublished, and this corrective pass must not introduce visitor self-approval.
- The current GLBs and provisional panel dimensions are not measured wrap templates. Camera orbit, a screen-space overlay, and provisional panel-local coordinates remain concept-only; none may be described as a surface-bound decal, UV coordinate, printable production file, or installer-approved fit. If arbitrary-angle attachment cannot be represented truthfully, constrain editing to documented concept adapters while keeping orbit/zoom available for inspection and defer real attachment to the measured panel/UV pipeline.
- Correction acceptance: car-mode orbit/zoom cannot alter marks; branding-mode edits cannot accidentally rotate the vehicle; mode switching preserves state; pointer, keyboard, desktop, and mobile paths are covered; text/image add, estimate, undo/delete/clear, and accepted-only publication behavior do not regress; and rendered Browser QA demonstrates the camera and branding gestures at multiple angles.
- Status at start: product scope and acceptance criteria are updated in `Prompt.md` and `Plan.md`. Implementation, focused tests, broad validation, rendered-browser evidence, and final acceptance are still pending; earlier fixed-view evidence does not satisfy this correction.

## 2026-08-14 — M1 / WP1.2: direct-manipulation and geometry-parity correction started

- The owner clarified that branding must be manipulated primarily on the vehicle itself: drag the selected mark directly across its conceptual panel, resize it from a visible corner handle, and rotate it from a separate visible rotation handle. Width, height, and rotation inputs in the side inspector are optional precision and accessibility fallbacks; they must not be required for the normal pointer workflow.
- Establish one canonical panel-local geometry contract for each placement: panel identifier plus normalized `x`, `y`, `width`, `height`, and `rotation`. Direct handles, fallback inputs, the Studio preview, an explicit local-demo campaign preview, and the later trusted accepted-placement renderer must read and write those same values. No campaign renderer may reset, reinterpret, approximate, or maintain a second copy of placement geometry.
- Preserve review safety: a local M1 shortcut may demonstrate how a mark would appear on the campaign car only when labeled **local demo only** and kept in memory. It is not submission, reservation, acceptance, approval, persistence, or payment. Real campaign publication remains fail-closed and accepts only a trusted owner/installer-reviewed record; draft, submitted/pending, rejected, and malformed records remain private.
- Preserve production honesty: the current GLBs, concept anchors, provisional dimensions, and panel-local geometry are unmeasured. Rotation and direct on-car manipulation improve the proposal mockup but do not create installer-approved UVs, a wrap template, seam/clearance proof, or printable production artwork.
- Correction acceptance: direct move, corner resize, and rotation handles work for text and local images; each action participates in undo/delete/clear history; optional numeric fallbacks remain synchronized and keyboard accessible; mode switching prevents car-orbit and branding gestures from colliding; and exact geometry parity is tested across Studio, local-demo campaign preview, and the accepted-only publication selector.
- Status at start: `Prompt.md` and `Plan.md` now record the clarified interaction and geometry contract. Implementation, focused tests, broad validation, rendered Browser evidence, and final acceptance remain pending; this entry does not claim the feature is complete.

## 2026-08-14 — M1 / WP1.2: closer campaign and Studio zoom correction started

- The owner requires materially closer zoom on both the main campaign vehicle and Placement Studio so small branding and vehicle details can be inspected. Preserve the current whole-vehicle default fit, but expand the inward zoom range through the shared vehicle-stage camera contract.
- Measured acceptance is a paired default-versus-closest screenshot check: the same stable small mark or vehicle feature must reach at least `1.75×` its default linear pixel size on campaign and Studio at desktop and mobile sizes. Recheck campaign open/closed and Studio views through front, side, rear, and three-quarter angles; intentional viewport-edge close-up cropping is distinct from prohibited near-plane slicing or camera/body intersection.
- Rollback: if the proposed close limit slices surfaces, enters the model, breaks attached branding, locks controls, or prevents zooming back out at any checked angle, raise the minimum camera distance to the nearest safe measured value and rerun. If safety prevents the `1.75×` target, retain the safe value and report the criterion as unmet instead of accepting visual corruption.
- Status at start: documentation is current; source changes, focused tests, measured screenshots, broad validation, and acceptance remain pending. No source or test file was changed for this note.

### Direct-manipulation validation note

- After calibrating the four door anchors and restricting the Studio to those measured planar concept surfaces, `pnpm typecheck` passed. The first broad `pnpm lint` stopped on one unused `container` binding in the concurrently expanded `PlacementPreview.test.tsx`; this is a test-only cleanup failure, not a runtime or geometry failure. Remove the unused binding, rerun lint, and retain the result in the final evidence entry.
- The next focused run overlapped the permanent-term domain edit: `Placement.term` became required while the Studio constructors and older fixtures still omitted it. That produced expected `unsupported-term` validation failures across the placement/UI suites and aborted the chained lint/build command. No failure was accepted; complete the term integration in the UI and fixtures, then rerun the focused and broad gates from a stable tree.

## 2026-08-14 — M1 / WP1.2: Permanent campaign placement planning option started

- The owner provisionally requested a second Studio term choice while retaining **12 months** as the default: **Permanent campaign placement**, priced by physical mark size from `$50,000` to `$100,000` plus a separately itemized production estimate.
- Record the deterministic local-planning formula as `areaRatio = clamp((areaSqIn - 9) / (2184 - 9), 0, 1)` and `permanentSponsorshipSubtotalUsd = round(50000 + 50000 × areaRatio)`. The endpoints are the current `3 × 3 in` minimum and largest `52 × 42 in` provisional panel. This is not launch pricing and must be revisited after physical vehicle measurement, installer review, final offer economics, and written-agreement review.
- Permanent is finite: it means the operational life of this specific campaign vehicle and owner project under the written agreement, not forever, a transferable lifetime right, or a promise to bind a future owner. Vehicle sale/transfer, retirement, repaint/rewrap, total loss, campaign closure, maintenance, damage, required removal/replacement, and other written exceptions may end, interrupt, relocate, replace, or otherwise modify display. Any downtime, replacement, relocation, credit, or remedy exists only if the final agreement says so.
- Safety boundary remains unchanged: the option is an in-memory local estimate only. It does not submit artwork, reserve inventory, accept or approve a placement, publish to the live campaign car, persist data, or take payment; owner/installer acceptance and reviewed written terms remain later gates.
- Pending acceptance includes default-term behavior, permanent endpoint/midpoint/monotonic/clamp arithmetic, separate production accounting, complete finite-term disclosure, responsive accessibility, and regression coverage proving term changes do not alter placement geometry or accepted-only publication rules.
- Status at start: durable product and test requirements are recorded. Implementation, focused tests, broad validation, rendered Browser evidence, owner/installer review, written terms, and final acceptance remain pending; no source or test file was changed for this note.

## 2026-08-14 — M1 / WP1.2: all-panel conceptual placement expansion started

- The owner expanded the Studio requirement from the currently calibrated subset to every existing listed panel: hood, liftgate, driver/passenger front fenders, driver/passenger front doors, driver/passenger rear doors, and driver/passenger rear-quarter panels.
- Each panel must act as a free conceptual surface rather than a predefined placement slot. Subject to the practical minimum and surface containment, visitors can choose arbitrary panel-local `x`, `y`, `width`, `height`, and `rotation` values through direct move, corner-resize, and rotation handles; optional side inputs remain synchronized accessibility/precision fallbacks.
- Curved or segmented body regions may use coordinated concept-proxy segments when a single plane cannot follow the visual form. These proxies remain local, provisional, and unmeasured. They do not establish printable fit, wrap distortion, seams/clearances, sensor safety, production dimensions, or installer approval.
- Image/icon placement must show the actual decoded local PNG, JPEG, or WebP on the concept proxy with preserved aspect ratio and supported transparency. Unsupported type/MIME, files over `5 MB`, and corrupt or undecodable content require an accessible error and no draft mutation. Artwork remains in the tab with no upload or persistence.
- Temporary image URLs require explicit ownership and cleanup: revoke superseded artwork on replacement and placement-owned URLs on delete, clear, route exit, or unmount, without revoking a URL still used by another placement. Studio and explicit local-demo campaign preview must display the same live image reference and geometry; invalid or revoked images must never appear as stale campaign branding.
- Preserve one geometry record from Studio to explicit local-demo campaign preview and later accepted-only publication. Editing must not move the camera, orbiting must not change stored geometry, and each mark must remain visually attached at its canonical view plus at least two oblique checked angles without floating, depth inversion, cross-panel jumps, or independent screen-space drift.
- Pending acceptance covers data-driven text/image manipulation on all ten panels, actual transparent/photographic image rendering, invalid/oversize/corrupt-file errors, object-URL cleanup, direct move/resize/rotate and history, camera stability, exact Studio-to-campaign content/geometry parity, canonical-plus-oblique attachment checks, desktop/mobile responsiveness, accessible controls, no upload request, Browser console health, and regression of the local-only/unmeasured/owner-installer-review boundary.
- Status at start: durable scope and acceptance criteria are updated. Implementation, focused tests, broad validation, rendered Browser evidence, and final acceptance remain pending; no source or test file was changed for this note.
- Superseded before acceptance by the owner-requested free-surface canvas decision below. The named-panel selector/anchor plan is retained here only as decision history and is no longer the active product contract.

### Image decode test baseline failure

- The first focused local-artwork run produced `12/13` passing tests. The image test looked for the unsupported-file alert synchronously, but the new decode-first file handler intentionally reports validation through an async path. The rendered state was still in `Processing artwork…` when the assertion ran.
- The test now waits for the accessible alert. This is a test-timing correction, not a relaxation of the MIME/extension rejection behavior.
- The next focused rerun produced `18/19` passing tests because the expanded image test called Testing Library's `waitFor` without importing it. Added the missing test import; production source was not involved in this failure.

## 2026-08-14 — M1 / WP1.2: camera-preserving branding mode correction

- Root cause: the shared Drei `Bounds` wrapper used continuous `observe` mode. A Canvas-size pulse caused by Studio interaction or layout could therefore call `refresh().reset().fit()` and discard the visitor's chosen camera distance even though tool and placement state were not direct camera dependencies.
- Replaced continuous bounds observation with `ControlledBoundsFit`. It fits on initial mount, explicit vehicle/presentation/surface changes, and debounced real `window` or `visualViewport` resize events only. `orbitEnabled`, placement selection, placement transforms, and placement-layer changes are intentionally absent from the fit token.
- Preserved wheel/pinch zoom in both tools while limiting drag-to-orbit to **Move car**. The close camera limit remains `2.2`; repeated wheel gestures produced a materially larger door/branding close-up without near-plane slicing in the checked driver-side view.
- Updated the Studio lede from a fixed “12-month proposal estimate” description to the term-neutral “placement estimate,” matching the default 12-month and provisional campaign-lifetime planning choices.
- Pinned Node `22.22.2` focused validation passed: `pnpm typecheck`, `pnpm lint`, Prettier checks for the touched source, and four focused Vitest files with 45/45 tests. The production build passed with CSS `43.73 kB / 8.43 kB gzip`, Studio JS `14.32 kB / 4.52 kB gzip`, app JS `233.71 kB / 72.97 kB gzip`, and deferred vehicle-stage JS `1,049.44 kB / 287.08 kB gzip`.
- In-app Browser QA loaded the rebuilt production preview, added red `ZOOM TEST` branding, zoomed the vehicle, switched **Move car → Move branding**, and clicked the mark. Before/after screenshots retained the same vehicle scale and framing; the selected mark exposed its direct-manipulation handles without a camera refit. No error-level runtime message appeared; only the already-recorded upstream Three.js `Clock` and `PCFSoftShadowMap` deprecation warnings remain.
- Final broad validation passed under pinned Node `22.22.2`: `pnpm test --run` (10 files / 101 tests), `pnpm typecheck`, `pnpm lint`, `pnpm build`, `pnpm format:check`, and `git diff --check` all exited `0`.

## 2026-08-14 — M1 / WP1.2: free-surface placement canvas supersedes panel selector

- The owner removed the panel/surface dropdown requirement. The Studio now treats eligible painted/body exterior geometry as one open placement canvas: in **Move branding**, direct pointer hits raycast to the vehicle and create or move a stable free-surface anchor at any eligible exterior point.
- Canonical concept geometry is no longer panel-local `x/y`. Record model/asset revision, mesh or primitive key, triangle plus barycentric hit, object-local point, local normal/tangent basis, requested physical width/height, rotation, artwork/text content, and projector/decal settings. Studio, explicit local-demo campaign preview, and later accepted-only publication must consume that same record without panel lookup or renderer-specific remapping.
- Artwork/text must projection-conform across supported curves, segmented geometry, and corners using tested decal, projector, UV, or equivalent surface geometry. Camera-facing HTML/screen planes are not acceptable. Cross-angle Browser evidence must show no floating, z-fighting, depth inversion, disappearance, screen-space drift, or jump to a neighboring mesh/panel.
- Raycast and footprint eligibility excludes glass, lamps/lights, wheels/tires/brakes, and sensor/camera regions in both source vehicle views. An ineligible hit or footprint is rejected accessibly and leaves the existing anchor/draft unchanged.
- Price remains a concept-only estimate driven by the visitor's requested physical width and height, not by a selected panel or claimed measured surface area. Raycast anchors and projection footprints remain unmeasured and require physical vehicle measurement, installer fit/clearance review, artwork preflight, and owner acceptance.
- Pending acceptance covers absence of a panel selector; eligible and ineligible raycast tests; representative front/side/rear/upper/curve/corner placements; direct move/resize/rotate and camera stability; exact Studio-to-campaign anchor/projection parity; local image continuity; canonical-plus-two-oblique no-floating checks; desktop/mobile Browser behavior; and regression of local-only, no-upload, no-checkout, and accepted-only publication boundaries.
- Status at start: `Prompt.md` and `Plan.md` now reflect the superseding free-surface contract. Source implementation, focused tests, broad validation, rendered Browser evidence, and final acceptance remain pending; no source or test file was changed for this note.
### 2026-08-14 — Free-surface VehicleStage integration checkpoint

- Replaced the named-panel UI contract with a single free-surface placement layer and began connecting closest-hit painted-body raycasts to conforming shader overlays.
- First pinned Node 22 `pnpm typecheck` failed as expected during the integration: ES2023 `findLast` was unavailable under the ES2022 target, one narrowed `surfaceAnchor` prop needed an explicit typed value, and the minimum print constants were not yet imported into `VehicleStage.tsx`.
- No runtime or validation claim is made at this checkpoint; the failures are being fixed before focused tests and browser evidence.

### 2026-08-14 — Free-surface first rendered failure

- The first real WebGL body click produced a valid anchor and enabled local campaign preview, but the artwork itself did not render. Browser console evidence identified a fragment-shader compile failure: the custom shader included `colorspace_pars_fragment` even though the current Three.js shader prefix already supplied those transfer functions, causing duplicate `LinearTransferOETF` and sRGB function bodies.
- The fix removes only the duplicate declaration include; the output color-space conversion remains in place. This rendered failure was not visible in mocked component tests and is now part of the browser acceptance evidence.

### 2026-08-14 — Immediate artwork placement follow-up

- Browser feedback showed that a locally decoded image could be added to the proposal yet remain absent from the 3D preview because the draft still required a separate tool switch and painted-body click. The follow-up implementation began adding automatic branding-mode entry and a first-visible-painted-surface starter anchor, while preserving explicit drag-to-relocate and fail-closed campaign publication.
- The first pinned Node 22 focused validation passed TypeScript, then ESLint rejected two intermediate React patterns: synchronous `setState` inside a selection effect in `PlacementPreview.tsx`, and an effect referencing `anchorFromIntersection` before that local function declaration in `VehicleStage.tsx`. These intermediate failures were not accepted; the tool state is being lifted to the parent event flow and the anchor builder is being reordered/stabilized before rerunning the gates.

### Automatic artwork placement validation checkpoint

- The first post-integration focused run passed 53/53 tests, followed by successful TypeScript, ESLint, and production-build gates. The final Prettier check then reported style drift in `src/components/localArtwork.ts` and `src/components/VehicleStage.tsx` and stopped the command chain with exit code `1`.
- This is a mechanical formatting failure, not an accepted completion state. Apply the repository formatter only to those two files, then rerun the complete test, typecheck, lint, build, formatting, and whitespace gates before acceptance.

### Automatic local artwork placement evidence

- Files in the completed slice include `src/components/PlacementStudioPage.tsx`, `src/components/PlacementPreview.tsx`, `src/components/VehicleStage.tsx`, `src/components/freeformVehiclePlacement.ts`, `src/components/localArtwork.ts`, their focused tests, and the exact local-demo campaign integration in `src/App.tsx`. The Studio no longer asks for a panel: it keeps one free-surface layer, enters **Move branding** after Add, raycasts the first visible eligible painted-body candidate, stores the exact closed-model face/barycentric/basis/projector record, and keeps manual click/drag relocation as the fallback.
- The conforming renderer shares eligible body geometry and projects the artwork in model space, so it follows body curvature and depth tests with the car instead of behaving like a floating HTML plane. Glass, lamps, wheels, brakes, cameras, and sensors remain rejected closest-hit targets. The explicit local-demo campaign preview consumes the same anchor/artwork/size/rotation object; this does not relax the later trusted owner/installer acceptance boundary.
- Image intake now waits for a real local decode before mutating the draft, shows a thumbnail and decoded dimensions, preserves PNG/JPEG/WebP aspect and supported transparency, reports corrupt/mismatched/oversized artwork accessibly, and keeps artwork in the tab. The first intermediate renderer showed a white or absent image before decode; that path is covered by the new lifecycle and rendered-pixel tests.
- A final orientation correction aligned DOM top-down placement coordinates with Three `CanvasTexture.flipY`. The prior branch inverted V twice and could render text or imagery upside-down; the corrected projector and its focused test preserve top-left orientation without changing the persisted surface anchor.
- Pinned Node `22.22.2` focused validation passed 53/53 tests. After formatting the two files recorded in the checkpoint above, final broad validation passed: `pnpm test --run` (15 files / 133 tests), `pnpm typecheck`, `pnpm lint`, `pnpm build`, `pnpm format:check`, and `git diff --check`. Production output was CSS `44.54 kB / 8.57 kB gzip`, Studio JS `16.68 kB / 5.40 kB gzip`, app JS `235.51 kB / 73.55 kB gzip`, and deferred vehicle-stage JS `1,066.51 kB / 292.13 kB gzip`; Vite retained only its existing large-chunk warning.
- In-app Browser evidence used the owner-provided `pepsi.png`: the decoded 225×225 preview was added, automatically appeared on visible painted side bodywork, remained attached/occluded correctly while orbiting, enabled the explicitly labeled local-demo handoff, and appeared on the campaign car at the identical body location. A fresh production reload also added red `CURVE TEST` text automatically in Move branding and rendered it upright on the body. The current bundle emitted no error-level console message; only the already-recorded upstream Three.js `Clock` and `PCFSoftShadowMap` deprecation warnings remain.
- Remaining boundary: the serialized free-surface contract is pinned to the current closed-model asset revision. Studio creation and local-demo rendering therefore use the closed vehicle; an independently measured open-model anchor/transfer contract and representative mobile/front/rear/corner rendered checks remain future WP1.2 work. None of this evidence makes the current raycast anchor a printable wrap or installer-approved physical coordinate.
## 2026-08-26 — M1 / WP1.2: final MVP closure pass started

- The owner requested a finish-up pass after a competing Tesla-branding concept appeared. This pass treats the existing documented M1 scope as the boundary: close concrete campaign/Studio integration, interaction, accessibility, responsive, and launch-readiness gaps without introducing live payment, unreviewed publication, backend persistence, analytics, or installer-grade placement claims.
- Target flow: campaign loads → visitor opens Placement Studio → creates and directly positions local text or decoded image branding → explicitly shows the selected local demo on the campaign car → campaign and Studio remain usable at desktop and mobile sizes without error-level console messages.
- Active acceptance gates are the WP1.2 focused interaction and lifecycle tests, the full `pnpm` validation suite under pinned Node `22.22.2`, rendered Browser checks at desktop and mobile viewports, and a final source/claim review. Remaining M2/M3/M4 work stays visibly gated unless a current M1 acceptance criterion requires it.

### Focused closure validation checkpoint

- The first focused rerun passed 34/34 behavior tests, then TypeScript correctly rejected a new test fixture using the invalid legacy surface value `driver` instead of `driver-side`. ESLint also warned that exporting a non-component retention helper from `PlacementStudioPage.tsx` would weaken React Fast Refresh boundaries.
- Neither failure affects production runtime. The fixture is being corrected and the pure retention helper is being moved to its own focused module before the same gates are rerun.

### Broad closure validation checkpoint

- After the focused fixes passed, the broad run reached 15/15 files and 136/136 tests, then passed TypeScript, ESLint, and the production build. The final formatting gate reported style drift only in `src/App.tsx` and `src/components/placementArtworkLifecycle.test.tsx`; all earlier gates in that chain remained successful.
- This formatting-only failure is not accepted as completion. The repository formatter will be applied only to those two files, followed by the full authoritative validation chain.

### Final closure evidence pack

- Product/runtime changes: `src/App.tsx` now keeps closed-model local-demo behavior understandable by labeling the open view and offering a direct **View placement** action; `index.html` has a light theme color and basic Open Graph/X share metadata; and `src/components/VehicleStage.tsx` no longer eagerly preloads both GLBs. The default open model is `6,006,492` bytes instead of immediately requesting both models (`12,904,404` bytes), removing `6,897,912` bytes or `53.45%` from the potential initial model request set while preserving on-demand closed-view loading.
- Artwork/privacy changes: `src/components/localArtwork.ts` verifies PNG/JPEG/WebP magic bytes in addition to MIME/extension and decode checks. `PlacementStudioPage.tsx` invalidates pending decode requests at unmount, so a late decode cannot create an unowned object URL. `placementArtworkRetention.ts` prunes image blobs once their placement IDs are unreachable from the bounded past/present/future history.
- Focused proof: the four changed behavior suites passed `34/34` tests under pinned Node `22.22.2`, including content-signature mismatch rejection, pending-decode unmount cleanup, unreachable-blob pruning, local-demo closed-view guidance, and existing Studio/campaign continuity.
- Broad proof after the recorded formatting correction: `pnpm test --run` passed `15/15` files and `136/136` tests; `pnpm typecheck`, `pnpm lint`, `pnpm build`, `pnpm format:check`, and `git diff --check` exited `0`. Production output was HTML `1.13 kB / 0.45 kB gzip`, CSS `44.64 kB / 8.60 kB gzip`, Studio JS `17.37 kB / 5.68 kB gzip`, app JS `235.65 kB / 73.58 kB gzip`, and deferred vehicle-stage JS `1,066.47 kB / 292.12 kB gzip`. Vite retained only its existing large-chunk advisory.
- Static preview proof: `pnpm preview --host 127.0.0.1` served `http://127.0.0.1:4173/`; a direct response check found the intended title, white theme color, Open Graph title, and X card metadata. Source scanning found no `fetch`, XHR, WebSocket, beacon, form submission, or browser-persistence API in `src`, and no remaining eager `useGLTF.preload` call.
- Documentation reconciliation: `Prompt.md`, `Plan.md`, `Setup.md`, `docs/CampaignModel.md`, `docs/AssetRegister.md`, `docs/ModelPipeline.md`, and `docs/LaunchRiskChecklist.md` now distinguish the functioning local prototype from future measured inventory, commerce, physical fulfillment, hosting, and public-operation gates. The closed-model anchor contract and the unbranded open-view boundary are explicit rather than approximated.

Acceptance status:

| Gate | Status | Evidence / boundary |
| --- | --- | --- |
| Build, typecheck, lint, unit/component tests, formatting | Passed | 136/136 tests and all recorded commands exited `0` under Node `22.22.2` |
| Local image validation and cleanup | Passed automatically | Magic-byte, MIME/extension, decode, 5 MB, race, URL, and retained-blob paths covered |
| Studio → explicit local-demo campaign record parity | Passed automatically; prior desktop render evidence retained | Same closed-model anchor/content/size/rotation record; open view is intentionally not remapped |
| Initial asset-request budget | Passed by source/byte audit | Default open GLB is `6,006,492` bytes and the closed GLB is no longer eagerly requested |
| Final desktop/mobile real-WebGL manipulation and screenshot matrix | Open | Browser control was listed but returned `No browser is available` twice, so this pass did not manufacture replacement evidence or claim the rendered gate passed |
| Keyboard-only free-surface relocation | Open | Size, rotation, selection, delete, and undo have HTML fallbacks; choosing a new 3D surface location remains pointer/touch based |
| M2 commerce/admin/legal/privacy | Deferred | No backend, payment, live acceptance, or production data flow was added |
| M3 physical placement/installer/insurance | Deferred | Concept anchors remain unmeasured and are not wrap templates |
| M4 hosting/domain/monitoring/public operation | Deferred | No provider, remote, domain, or public deployment is configured |

- Rollback status: no rollback trigger fired for the automated M1 slice. The project must not be called payment-ready, installation-ready, or public-launch-ready. Final real-WebGL desktop/mobile interaction evidence remains the only local technical acceptance blocker; production work also remains gated by the explicit M2–M4 decisions above.

### Baseline commit whitespace checkpoint

- The initial root commit was created as `66a005c` with the required message `Commit #1 - Complete Million Dollar Model X M1 prototype`, making the previously untracked project recoverable.
- The pre-commit cached whitespace check reported legacy trailing blank lines in `.gitignore`, `.nvmrc`, and `Implement.md`, plus Markdown hard-break spaces in four design/risk documents. Because the command chain did not stop before the commit, these were corrected and rechecked in scoped follow-up commit `26e9141`; `git diff --check` passed and the working tree returned clean.

## 2026-08-27 — M1 / WP1.2: floating campaign Studio prompt started

- The owner requested a floating home-page phrase in the spirit of “brand my Model X” or “have a moving billboard.” The selected campaign copy is **Brand my Model X** with the secondary line **Put your brand in motion.**
- Scope is one subtle, keyboard-accessible hero link to the existing canonical `STUDIO_HASH` route. It remains subordinate to the vehicle/title and is a concept-only Studio discoverability prompt—not an offer, reservation, approval, payment action, or promise of exposure.
- Intended integration point is the campaign `.stage-shell` beside `CampaignHud`, `SocialContactRail`, `VehicleViewToggle`, and `InteractionRail`. Motion must not affect layout or vehicle gestures outside the link, and it must reduce to a static treatment under `prefers-reduced-motion: reduce`.
- The owner extended the same slice with an information-icon control explaining the planned deep-blue wrap, accepted branding formats and review standards, the default 12-month term, the campaign-specific meaning and end conditions of a Permanent placement, the `$1,000,000` gross-sponsorship goal, and direct contact for a written custom agreement. The explainer must not imply that a draft is approved or that Permanent means forever.
- First Dia rendering showed the floating prompt and information control correctly, and the explainer was exposed in the accessibility tree after activation, but its panel did not visually paint above the transformed floating container. The panel is being lifted to a top-level portal/fixed overlay so it has a reliable stacking and positioning context before acceptance.

### Floating prompt and sponsorship explainer evidence pack

- `src/components/CampaignStudioPrompt.tsx` now provides one semantic `STUDIO_HASH` link with the exact owner-approved phrases **Brand my Model X** and **Put your brand in motion**, plus a separate information button. `src/App.tsx` mounts it in the campaign stage, and `src/styles.css` gives it a transform-only float, hover/focus pause, reduced-motion static state, mobile layout, and isolated pointer targets.
- The explainer is portaled to `document.body` and fixed above the campaign stage so it no longer inherits the floating wrapper's transformed stacking context. It states the planned deep-blue wrap and eligible graphics, human content review and prohibited categories, the default 12-month planning term, the finite campaign-vehicle meaning and end conditions of Permanent, the `$1,000,000` gross sponsorship-sales goal, the draft-versus-written-agreement boundary, and a direct owner email path.
- `src/App.test.tsx` verifies the canonical Studio route, exact prompt copy, collapsed/expanded semantics, required explainer claims, contact URL, visible-close dismissal, and Escape dismissal. The focused run passed `1/1` file and `4/4` tests under pinned Node `22.22.2`.
- Live Dia QA at `http://127.0.0.1:4173/#campaign` rendered the actual WebGL Model X with the new prompt at the lower-right without obscuring the title, vehicle, social/view controls, or interaction rail. A separate isolated browser capture visually confirmed the portaled open panel, complete copy, close control, contact action, and prompt stacking at a `1440 × 1000` desktop viewport. The browser accessibility tree also exposed the expanded content after activation.
- Final broad validation under pinned Node `22.22.2` passed: `pnpm test --run` (`15/15` files, `136/136` tests), `pnpm typecheck`, `pnpm lint`, `pnpm build`, `pnpm format:check`, and `git diff --check` all exited `0`. Production output was HTML `1.13 kB / 0.44 kB gzip`, CSS `50.10 kB / 9.42 kB gzip`, Studio JS `17.37 kB / 5.68 kB gzip`, app JS `238.74 kB / 74.44 kB gzip`, and deferred vehicle-stage JS `1,066.47 kB / 292.12 kB gzip`; Vite retained only its existing large-chunk advisory.
- Boundary retained: this prompt and guide improve Studio discoverability and explain a proposal conversation. They do not reserve inventory, approve artwork, promise exposure, accept payment, create a written agreement, or make the project installation- or public-launch-ready. The broader WP1.2 rendered manipulation and M2–M4 business/production gates remain open exactly as recorded in `Plan.md`.

## 2026-08-27 — M4 / WP4.1: GitHub Pages public-preview publishing started

- The owner created the public repository `https://github.com/IftatBhuiyan/mymilliondollarx` and explicitly requested that the finished local repository be pushed there, with GitHub Pages automation ready for the custom domain the owner will connect.
- This is a public **prototype preview** publishing slice, not approval to activate payments, public artwork submission, live inventory acceptance, analytics, a database, or a claim that M2–M4 operational/legal/physical gates have passed.
- Current primary documentation checked before implementation: GitHub's Pages custom-workflow and custom-domain guides plus Vite's static-deployment guide. The selected workflow uses the official Pages artifact/deployment path and derives Vite's base path from `actions/configure-pages`, allowing both the repository Pages subpath and a later custom-domain root without storing domain DNS data in source.
- Acceptance for this slice: pinned GitHub-owned actions; Node/pnpm versions match the repository; frozen-lockfile install; full quality gates before deploy; `dist` artifact only; workflow source set to GitHub Actions; successful push; remote/action status inspected; published URL smoke-tested when GitHub reports deployment complete. Custom-domain DNS and GitHub custom-domain entry remain owner-controlled follow-up.

### Repository-path deployment checkpoint

- The first local Pages-path build correctly prefixed the generated HTML's JS and CSS with `/mymilliondollarx/`, but a compiled-source scan found that `VehicleStage` still requested both public GLBs from the origin-root `/models/...` path. That would work after a root custom domain was attached but would fail at GitHub's interim repository URL.
- The model loader is being changed to resolve both URLs from Vite's `import.meta.env.BASE_URL`. The provenance-only closed-model path remains its canonical source identity and is not a network URL. This issue was found before enabling Pages or pushing the release.

### GitHub Pages deployment evidence

- Local release commit `709280f` (`Commit #4 - Publish campaign prompt and Pages workflow`) was pushed to the new `origin` at `https://github.com/IftatBhuiyan/mymilliondollarx.git`; local `main` now tracks `origin/main`.
- GitHub Pages was enabled through the authenticated repository API with `build_type=workflow`. GitHub returned `https://iftatbhuiyan.github.io/mymilliondollarx/` and no custom-domain value, matching the owner-controlled DNS/domain boundary.
- GitHub Actions run `33110584530` passed. The `build` job completed in `54s`: checkout, Node `22.22.2`, pinned pnpm through Corepack, frozen-lockfile install, all quality gates, Pages configuration, Pages-aware production build, and artifact upload succeeded. The dependent `deploy` job completed in `11s` and reported success.
- The published URL returned HTTP `200` immediately. The returned HTML contained the expected Million Dollar Model X title/metadata and `/mymilliondollarx/` JS/CSS references. Direct HTTPS smoke checks returned `200` for the compiled CSS, `models/model-x.glb`, and `models/model-x-closed.glb`, confirming the repository-path asset correction reached production.
- Local final validation for the shipped source passed under Node `22.22.2`: `15/15` Vitest files and `136/136` tests, TypeScript, ESLint, source formatting, workflow-YAML formatting, `git diff --check`, root production build, repository-path production build, local repository-path page/asset requests, and both local repository-path model requests. Vite retained only the documented large deferred vehicle-chunk advisory.
- Remaining owner action: in this repository's **Settings → Pages**, enter the purchased custom domain and save it, then apply GitHub's requested DNS records at the registrar and wait for verification before enabling/enforcing the final domain path. The current GitHub Pages URL is already publicly reachable; no domain connection is claimed yet.

### Custom-domain state changed during final verification

- After the successful deployment checks above, GitHub Pages metadata changed to `cname=www.mymilliondollarx.com`, `html_url=http://www.mymilliondollarx.com/`, and `https_enforced=false`. This was an external owner/domain configuration change, not a repository commit.
- Current DNS still routes `www.mymilliondollarx.com` through `ext-sq.squarespace.com`, and both the apex and `www` resolve to Squarespace addresses. The custom domain therefore serves the registrar/host placeholder instead of the GitHub artifact. GitHub's project URL has also begun redirecting uncached asset requests to that custom domain, so it must not be promoted as a working fallback while the mismatch exists.
- Run `33110943478` for final repository commit `d519b5c` passed (`build` `1m14s`, `deploy` `9s`). Its downloaded `github-pages` artifact was inspected directly: HTML asset references use root paths (`/assets/...`), both model files are present under `/models/`, and the compiled loader requests `/models/model-x.glb` plus `/models/model-x-closed.glb`. That is the correct output for the configured root custom domain.
- Remaining blocker is DNS only: point `www` at GitHub Pages as requested by GitHub's Pages settings, complete any apex records/redirect the owner wants, wait for GitHub's DNS verification, then enforce HTTPS and rerun the live HTML/JS/CSS/GLB/browser smoke checks. Repository source, build, artifact, and deployment are complete; the domain is not live on GitHub yet.

## 2026-08-27 — M4 / WP4.1: custom-domain cutover verification started

- The owner confirmed the Squarespace DNS edits are complete and supplied screenshots showing GitHub's four requested apex `A` records, the `www` CNAME to `iftatbhuiyan.github.io`, and a successful GitHub Pages DNS check.
- This pass will record authoritative/public-resolver propagation, distinguish stale Squarespace cache paths from the deployed GitHub artifact, and leave DNS and HTTPS controls unchanged unless the evidence identifies a repository defect.

### Custom-domain propagation evidence

- The saved Squarespace records match GitHub Pages: apex `A` records are `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, and `185.199.111.153`; `www` is a CNAME to `iftatbhuiyan.github.io`. GitHub Pages reports `DNS check successful`, `cname=www.mymilliondollarx.com`, and the expected workflow deployment. HTTPS enforcement is still unavailable and the Pages API reports `https_enforced=false` while certificate provisioning catches up.
- Resolver evidence is split, confirming propagation rather than an application defect. Cloudflare `1.1.1.1` returns the new GitHub apex and `www` records. Google `8.8.8.8` returns the new apex records but still returns the legacy `ext-sq.squarespace.com` CNAME for `www`. The local resolver still returns the legacy Squarespace apex and `www` paths. The records shown by the owner carry a four-hour TTL, so those cached answers can remain visible until their TTL expires.
- Runtime evidence follows the resolver split. A normal HTTPS Browser navigation still reached the Squarespace **Coming Soon** page. A normal HTTP request reached GitHub Pages, and direct HTTPS requests pinned separately to all four GitHub Pages edge addresses returned the deployed application HTML with `server: GitHub.com` and the current artifact timestamp. The completed GitHub artifact is therefore present and correctly bound at the GitHub edge; no source change, rollback, DNS edit, or redeploy is indicated.
- Remaining owner-controlled gate: leave the saved records unchanged, wait for resolver caches and GitHub certificate provisioning, enable **Enforce HTTPS** when GitHub makes it available, then repeat the live HTTPS page, JS, CSS, both GLBs, and rendered WebGL/browser checks before sharing the custom domain publicly.
- Documentation diff and `git diff --check` passed. The first formatting check did not run because this shell did not expose `corepack` on `PATH`; this is an environment-path failure, not a formatting or application failure. The check will be rerun with the repository's pinned Node toolchain explicitly selected.
- The rerun explicitly selected `/Users/iftatbhuiyan/.nvm/versions/node/v22.22.2/bin`; `corepack pnpm format:check` and `git diff --check` both exited `0`. No application source changed in this propagation-only documentation checkpoint, so the pushed Pages workflow remains the authoritative full test/typecheck/lint/build gate.
