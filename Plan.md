# Million Dollar Model X — Delivery Plan

## Current status

- **Active milestone:** M1 — Public prototype and inventory model
- **Active work package:** WP1.2 — Local Placement Studio proposal prototype
- **Implementation status:** WP1.1 and the closed-model technical slice of WP1.2 are implemented and automated-tested. The campaign, open/closed vehicle viewer, local-only Studio, free-surface text/image projection, direct manipulation, provisional estimate, Credits route, social/contact rail, floating Studio prompt and sponsorship explainer, and explicit closed-view local-demo handoff are present. WP4.1 publishes this bounded static prototype through a passing GitHub Pages workflow. GitHub is configured for `www.mymilliondollarx.com`, and the owner has saved GitHub's requested Squarespace DNS records. Public resolvers are still split between the legacy Squarespace target and GitHub during the four-hour record TTL, so the custom domain must not be promoted until propagation stabilizes, GitHub provisions HTTPS, and the final live browser/asset checks pass. This public preview does not close WP1.2's remaining real-WebGL desktop/mobile manipulation, representative-surface/oblique, footprint-eligibility, keyboard-location, or close-zoom gates and does not activate measured inventory, trusted acceptance, written agreements, live payment, physical installation, or broader public operations.
- **Last updated:** 2026-08-27

## Success metrics

The primary campaign metric is a clearly defined, auditable total toward $1,000,000. Before launch, the team must select whether the public number represents paid gross sponsorship revenue, another accounting state, or multiple explicitly labeled totals.

Supporting product metrics:

- available, reserved, sold, installed, expired, and refunded inventory by zone;
- gross paid sponsorship revenue and refunds, without exposing sensitive payment data;
- application-to-approval and approval-to-payment conversion;
- average order value and revenue by placement class;
- fulfillment time from payment/artwork approval to physical installation;
- verified site traffic, sponsor click-throughs, and content reach, clearly separated from estimates;
- sponsor satisfaction, disputes, chargebacks, and renewal/upgrade interest;
- page performance, accessibility, error rate, and checkout completion health.

## Milestones and work packages

### M0 — Campaign definition and visual direction

#### WP0.1 — Precedent and risk research (completed for concept stage)

- Confirm how the Million Dollar Homepage and current Million Dollar Toilet precedent frame inventory, pricing, progress, and fulfillment.
- Identify advertising, endorsement, trademark/non-affiliation, vehicle-display, tax, payment, privacy, and content-moderation questions requiring professional or jurisdiction-specific review.
- Record primary source links and distinguish confirmed facts from hypotheses.

#### WP0.2 — Campaign mechanics and offer architecture (proposed for owner review)

- Define the sponsor deliverable, inventory unit, placement term, approval process, production workflow, and public counter.
- Draft a pricing ladder that can mathematically reach $1,000,000 without pretending all vehicle surfaces have equal value.
- Define the spectator story and content loop that create attention beyond the decal itself.

#### WP0.3 — Visual direction selection (completed)

- Produce multiple genuinely different brand/site concepts.
- Compare first-viewport clarity, vehicle focus, credibility, shareability, inventory legibility, and feasibility.
- Reconcile the selected art direction with the now-explicit interaction reference: a full-viewport 3D sponsored object, ever-present remaining total, onboarding story, and sponsor media panels.
- Select or combine a direction with explicit user approval before production implementation.

Accepted result: Direction D is the production shell, with Direction B contributing only the inventory arithmetic and Direction C contributing only story/ledger treatment. The exact contract is `design/ProductionDesignSpec.md`.

#### M0 acceptance criteria

- `Prompt.md` reflects the user goal, non-goals, constraints, scope, and open decisions.
- Campaign mechanics and the meaning of the $1,000,000 counter are unambiguous enough to prototype.
- A preliminary inventory/pricing model sums to the campaign target and identifies fulfillment costs separately.
- Risk checklist cites current primary sources and identifies matters needing counsel, tax, insurance, installer, or local-authority confirmation.
- At least three distinct visual directions are inspectable; one is selected or a synthesis is explicitly described.
- `Documentation.md` records research, concept evidence, decisions, and remaining unknowns.

#### M0 validation

- Manual arithmetic check of inventory quantity × price by placement class.
- Source-link review for every current legal/platform claim.
- Copy review for misleading affiliation, reach, revenue, or sponsor-outcome claims.
- Visual comparison at desktop and mobile concept sizes after a direction is selected.
- Documentation completeness and internal-link/path review.

#### M0 rollback/stop conditions

- Stop checkout planning if the offer cannot be described with a finite deliverable, price, term, review policy, and refund/cancellation rule.
- Remove or rewrite claims that cannot be substantiated.
- Do not use a vehicle image, Tesla/Carvana mark, sponsor artwork, or personal record without the appropriate right or permission.
- Do not lock implementation while core mechanics or the production design remain materially undecided.

### M1 — Public prototype and inventory model

#### Approved prototype stack

- React + TypeScript + Vite for the application shell.
- Three.js through React Three Fiber for the interactive vehicle stage.
- React Three Drei for focused scene controls/helpers when the selected current versions pass the package-age and compatibility gates.
- Vitest + Testing Library for focused data, interaction, and accessibility-oriented component tests.
- CSS modules or plain scoped CSS organized around the accepted design tokens; no general-purpose component framework.

Exact package versions are selected only after registry publication-date and compatibility review under the seven-day `minimumReleaseAge` policy. `Setup.md` and `Documentation.md` must record the chosen versions before installation.

#### Work packages

- Choose the stack and establish the repository/toolchain.
- Implement the accepted responsive design system and public story page.
- Keep the deterministic vehicle-zone model as future measured-inventory groundwork; do not render an availability map until zones bind to measured physical surfaces.
- Integrate verified open- and closed-door derivatives from the owner's supplied models, a user-controlled view switch, deep-blue paint, cream upholstery, and an owner-approved light-studio material/lighting treatment calibrated against the owner-supplied Sketchfab-quality reference.
- Remove provisional world-space placement markers and fixture inventory from the rendered prototype until zones can bind to measured named panels or durable decal/UV coordinates.
- Publish a discoverable Credits route with the model creator, original Sketchfab link, exact CC BY 4.0 license, modification notice, and non-affiliation language.
- Keep the earlier fixture sponsor-detail/application flow out of the current truthful no-inventory M1 surface; the local Placement Studio is the only proposal path in this prototype.
- Add privacy, accessibility, performance, and SEO baselines.

#### M1 acceptance criteria

- The accepted design is implemented faithfully across desktop and mobile.
- Visitors can understand the campaign and inspect both vehicle states without mistaking provisional fixture inventory for live placements.
- No provisional fixture inventory is presented as available, reserved, sold, or physically mapped.
- No control is deceptively inert; the campaign → Studio → local proposal → explicit closed-view campaign demo path works end to end without network submission.
- Build, typecheck, lint, focused tests, browser interaction, accessibility, and rendered visual checks pass and are recorded.

#### Provisional validation commands

- `pnpm install --frozen-lockfile` after the initial reviewed lockfile exists.
- `pnpm typecheck`
- `pnpm lint`
- `pnpm test --run`
- `pnpm build`
- `pnpm preview --host 127.0.0.1`
- Browser verification at the accepted `1536 × 1024` viewport plus a mobile viewport, covering the initial campaign stage, story onboarding, open/closed vehicle states, Studio text/image proposal flow, direct manipulation, explicit local-demo handoff, keyboard focus, reduced-motion behavior, no-upload behavior, and console health.

These command names are authoritative for M1; package bootstrap must provide them without weakening the configured `minimumReleaseAge` protection.

#### M1 performance budgets

- Initial application shell should render a meaningful loading/fallback state before the 3D asset is ready.
- The optimized vehicle asset target is at most 10 MB compressed transfer for the first prototype, with a documented stretch target below 6 MB.
- The default desktop scene should target 60 frames per second on the development Mac and remain usable at 30 frames per second on the documented minimum mobile test device/emulation.
- Avoid loading story video embeds or analytics until the user requests the corresponding state.
- Expensive 3D loading/conversion must be cancelable or safely superseded and must not block accessible HTML controls.

#### M1 rollback conditions

- Use the accessible static vehicle fallback for a device that cannot initialize WebGL or when the optimized asset fails to load.
- Disable model auto-rotation and nonessential scene motion under reduced-motion preferences.
- Keep fixture data and inquiry submission local-only; do not add a backend, upload service, external form transmission, analytics, or live payments in M1.
- If the supplied model cannot meet the asset/performance/rights gates without unacceptable visual damage, stop its production use and retain a documented fallback asset path rather than shipping the 72.3 MB source.

#### WP1.2 — Local Placement Studio proposal prototype

- Add a discoverable `#studio` route that preserves the existing light technical design system and keeps the public campaign stage uncluttered.
- Add one floating campaign-stage Studio prompt using **Brand my Model X** and **Put your brand in motion**, linked through the canonical Studio route. Keep its visual weight below the car/title and retain the existing preview-only, no-reservation boundary.
- Pair that prompt with an accessible information control explaining the wrap/graphics concept, review standards, 12-month default term, defined Permanent option, campaign goal, draft-versus-agreement boundary, and direct contact path without inventing guaranteed exposure or an unbounded lifetime promise.
- Add a compact, accessible social/contact rail immediately left of the campaign's vehicle-view switch, using direct profile links and a native email link without third-party embeds or tracking.
- Let a visitor add local PNG/JPEG/WebP artwork or branding text, then directly drag the mark on the car, resize it from a visible corner handle, rotate it from a distinct rotation handle, select it, and undo, delete, or clear edits. Side width, height, and rotation inputs are optional precision/accessibility fallbacks and must update the same placement record as the on-car controls.
- Decode an allowed local image before creating its placement, render that exact image on the concept proxy with aspect ratio and supported alpha transparency intact, and keep it local to the tab. Reject unsupported type, MIME mismatch, files over `5 MB`, and corrupt/undecodable PNG/JPEG/WebP content with an accessible error and no placement mutation.
- Own every temporary image object URL explicitly: revoke the superseded URL on artwork replacement and revoke placement-owned URLs on delete, clear, route exit, or Studio unmount. Do not transmit the file, persist its bytes or URL, or reuse a revoked URL in campaign preview state.
- Remove the panel/surface dropdown and treat the eligible painted/body exterior as one open 3D placement canvas. In **Move branding**, pointer placement and movement must raycast against an explicit eligibility-filtered exterior target set rather than a screen overlay or a preselected panel.
- Store a stable free-surface anchor and projection record: model/asset revision, mesh or primitive key, triangle index plus barycentric coordinates, object-local hit point, local normal/tangent basis, requested physical width/height, rotation, and projector/decal settings. Resize and rotation update the projection footprint without replacing the underlying anchor unless the visitor explicitly moves it.
- Use a projector, decal geometry, UV-space transform, or another tested surface-conforming method that can follow eligible curved/segmented body geometry and supported corners across multiple triangles. Preserve image aspect in projector space while allowing the expected surface projection to conform; never substitute a camera-facing HTML/screen-space plane.
- Reject a closest pointer hit on glass, lamp/light, wheel/tire/brake, or sensor/camera geometry. The closed-model concept projector renders only on eligible painted geometry, so artwork is visually masked rather than painted across excluded meshes; a clipped concept footprint is not installer clearance and remains subject to physical preflight. A rejected pointer target produces accessible guidance and leaves the existing anchor unchanged. Open-model anchors are deferred until that independently structured asset has its own versioned anchor contract.
- Keep the 3D preview freely orbitable and zoomable with the same primary drag and scroll/pinch affordances as the campaign stage. Provide explicit **Move car** and **Move branding** modes: car mode owns orbit/zoom gestures, while branding mode owns placement selection, movement, resize, and rotation gestures.
- Lower the shared campaign/Studio close-zoom limit enough to inspect small marks and vehicle details while preserving a collision-safe camera envelope, recoverable controls, and the existing whole-vehicle default fit.
- Calculate provisional dimensions, occupied area, production estimate, and total with 12-month Season 1 selected by default. Add a separate **Permanent campaign placement** planning option whose sponsorship subtotal scales monotonically by physical area from `$50,000` to `$100,000`, then adds production as a separate estimate.
- Use one deterministic provisional permanent-price function based only on the visitor's requested physical dimensions: `areaRatio = clamp((areaSqIn - 9) / (2184 - 9), 0, 1)`, where `9 sq in` is the current `3 × 3 in` minimum and `2184 sq in` is the current maximum planning-reference area (`52 × 42 in`); `permanentSponsorshipSubtotalUsd = round(50000 + 50000 × areaRatio)`. This formula is a local planning hypothesis and must be revisited after physical measurement and offer/legal review.
- Define Permanent in adjacent UI copy as the operational life of this specific campaign vehicle/owner project, subject to the written agreement. It is not forever or transferable to a future owner; sale/transfer, retirement, repaint/rewrap, total loss, campaign closure, maintenance, damage, required removal/replacement, and written exceptions may end, interrupt, relocate, replace, or otherwise change the placement.
- Keep every proposal in memory only. Do not transmit, persist, publish, reserve, accept payment, or imply that a raycast/free-surface anchor or requested physical dimensions are measured production coordinates.
- Preserve a clear publication boundary: only a later owner/installer-accepted placement record may feed the real main campaign vehicle renderer. Studio, explicit local-demo campaign preview, and accepted renderer must consume the exact same free-surface anchor, requested size/rotation, asset/text content, and projector/decal settings without a panel remap or renderer-specific conversion. Draft, pending, or rejected Studio artwork must never appear on the live campaign stage; any M1 shortcut remains explicitly local-demo-only.

WP1.2 acceptance criteria:

- The floating Studio prompt renders its two phrases exactly once as one semantic, keyboard-reachable link to `STUDIO_HASH`; it does not replace the campaign H1, consume vehicle gestures outside its hit area, transmit data, or imply publication, approval, reservation, payment, guaranteed exposure, or Tesla affiliation. Its transform-only motion pauses on hover/focus and becomes static under reduced motion. Desktop and mobile layouts do not overlap essential stage controls or introduce horizontal overflow.
- Its information button exposes an accessible, dismissible explanation of the deep-blue wrap plan, allowed branding formats, review boundaries, 12-month default, campaign-specific Permanent definition and end conditions, `$1,000,000` gross-sales goal, written-agreement requirement, and owner email. Escape and the visible close control dismiss it, keyboard focus remains usable, and the explainer never claims that a draft is installed, approved, reserved, permanent forever, or guaranteed to produce results.
- The complete add → select → direct on-car move/corner-resize/rotate → estimate → undo/delete workflow works with text and a validated local image without requiring side-form dimensions for ordinary pointer use.
- No panel/surface combobox or equivalent preselection control appears in the Studio. Pointer tests place both text and validated local images directly at representative eligible front, driver side, passenger side, rear, upper-body, curved, and corner hits; each can move to another eligible hit, resize, rotate, undo, delete, and clear.
- Image tests use decodable PNG with transparency, JPEG, and WebP fixtures and prove that the selected pixels render in the Studio concept projection—not a placeholder—without stretching in projector space or losing alpha where supported. The explicit local-demo campaign preview receives the same image content and free-surface projection record so Studio-to-campaign continuity is visible.
- Validation tests reject unsupported extension/type, MIME mismatch, corrupt or undecodable content, and payloads over `5 MB` with an accessible error; no invalid placement is added and existing draft state remains intact. Object-URL lifecycle tests cover replacement, delete, clear, and unmount and prove each owned URL is revoked without revoking a URL still used by another placement.
- In **Move car** mode, pointer drag orbits the vehicle and scroll/pinch zooms it without moving, resizing, deleting, or selecting branding. The interaction and instruction language match the campaign stage closely enough that a visitor can inspect front, side, rear, and three-quarter angles without learning a second camera model.
- In **Move branding** mode, the camera remains stable while the selected mark can be selected, dragged directly, resized from a visible corner handle, rotated from a separate visible rotation handle, nudged, deleted, or undone. The active mode is visually and programmatically exposed, and switching modes preserves the current camera and draft proposal state.
- Optional side width, height, and rotation controls provide a keyboard-accessible precision fallback, stay synchronized with direct manipulation, and never become a prerequisite for moving, sizing, or rotating a mark.
- Pricing and physical dimensions are deterministic and tested, use a practical minimum readable size, and remain labeled as estimates pending vehicle and installer measurement.
- A new Studio proposal defaults to 12 months. Selecting Permanent recalculates only the sponsorship term price from requested physical dimensions, keeps production separately itemized, and never mutates the free-surface anchor, projection, or artwork.
- Permanent-pricing tests cover exact `$50,000` sponsorship at `9 sq in`, exact `$100,000` at `2184 sq in`, a deterministic rounded midpoint, monotonic intermediate sizes, clamping outside the provisional range, and addition of—not absorption into—the production estimate.
- The Permanent definition and every named end/interruption condition are visible and programmatically associated with the term control and estimate. Copy never says forever, lifetime guarantee, transferable, purchased, reserved, accepted, or approved.
- Pointer and keyboard paths, direct move/corner-resize/rotation handles, fallback input synchronization, mode ownership and switching, orbit/zoom behavior, focus states, file validation, empty/selected states, desktop and mobile layouts, route navigation, and console health are verified.
- Direct branding manipulation and term changes do not reset, refit, rotate, or otherwise jump the camera. Orbit/zoom does not mutate the free-surface anchor or projection record, and there is no selector-driven camera framing transition.
- Anchor-contract tests prove that Studio preview, explicit local-demo campaign preview, and later accepted-only campaign publication consume byte-for-byte-equivalent model/mesh/triangle/barycentric anchor identity, local basis, requested width/height, rotation, content reference, and projector/decal parameters without a named-panel lookup, default, or conversion.
- Closed-model raycast eligibility tests accept representative painted/body exterior triangles and reject glass, lights/lamps, wheels/tires/brakes, and sensor/camera triangles. A rejected move preserves the prior anchor and provides an accessible error/status message; the open model must not receive a remapped closed-model anchor.
- Rendered Browser checks orbit each representative flat, curved, segmented, and corner projection through its canonical view plus at least two materially different oblique angles. Studio and campaign must keep the mark on the same underlying surface with no floating, depth inversion, z-fighting, screen-space drift, disappearance, or jump to a neighboring panel/mesh.
- Rendered Browser checks include an actual transparent local image and a photographic local image, verify recognizable undistorted content in Studio and local-demo campaign preview, confirm no network upload request occurs, and confirm replacement/deletion does not leave stale artwork visible.
- At the closest permitted zoom, a stable small mark or vehicle feature measures at least `1.75×` its linear pixel size at the default fit in paired screenshots from both campaign and Studio at the accepted desktop viewport and a mobile viewport. Verify campaign open and closed models plus the closed-model Studio at front, side, rear, and three-quarter angles. Viewport-edge cropping is acceptable for an intentional close-up; near-plane surface slicing, camera/body intersection, inverted geometry, disappearing attached branding, control lock-up, or inability to zoom back to the default fit is not.
- The orbitable preview and every placement remain labeled concept-only and unmeasured; no raycast hit, triangle/barycentric anchor, projection footprint, requested dimension, UV/decal transform, or estimate is represented as a printable wrap, measured vehicle coordinate, or installer-approved fit.
- At the accepted desktop and mobile viewports, the open placement canvas has no panel selector; direct targeting and handles remain usable without overflow/control overlap; camera/branding gesture ownership stays clear; Studio-to-campaign anchor parity remains visible; and no error-level Browser console message is introduced.
- `pnpm typecheck`, `pnpm lint`, focused tests, `pnpm test --run`, `pnpm build`, `pnpm format:check`, `git diff --check`, and rendered Browser QA pass and are recorded in `Documentation.md`.

WP1.2 rollback conditions:

- If the consolidated asset cannot provide a stable raycast identity and surface-conforming projection for a hit, reject that location, explain that it is unavailable in the concept tool, and leave the free-surface acceptance criterion open. Do not fall back to a panel dropdown, screen-space overlay, camera-facing plane, or a floating approximate anchor.
- If any vehicle/view/angle intersects or clips at the proposed close-zoom limit, raise the minimum camera distance to the nearest measured safe value and rerun the paired screenshot check. If the safe limit cannot reach the `1.75×` target, keep the collision-safe distance, record the achieved ratio, and leave this acceptance criterion open rather than shipping geometry clipping.
- Remove the Permanent planning option if its finite campaign-vehicle meaning, termination/interruption events, separate production cost, and local-estimate status cannot remain clear at desktop and mobile sizes. Do not connect it to checkout, reservation, real acceptance, or public publication until owner, installer, and reviewed written-agreement gates are complete.
- Remove or disable any control that appears to submit, reserve, publish, save, or charge without a reviewed M2 service behind it.

### Deferred UI work package — FSD Visuals

Status: recorded for a future milestone; not active during the current M1 build.

- Replace the long-term dark matrix/grid presentation with an original bright, animated driving-world visualization.
- Use the owner-supplied circa-2020–2022 Tesla marketing captures only as private references for broad qualities: a high-key world, simplified surrounding traffic, blue route cues, moving road scenes, and parking-overview composition.
- Preserve the campaign's transparent arithmetic, sponsor selection, semantic inventory, story/proof panels, local-to-live commerce gates, accessibility, and independent-owner disclosure.
- Do not reuse Tesla screenshots/assets/wordmarks or imply actual FSD, Autopilot, sensor, navigation, safety, or vehicle-connected functionality.
- Before replacing Direction D, create at least three original concepts, obtain owner approval, and pass the originality, comprehension, accessibility, reduced-motion, mobile, and performance gates in `design/FSD-Visuals.md`.

### M2 — Sponsor operations and commerce readiness

#### Work packages

- Add authenticated owner/admin inventory and approval workflows.
- Integrate artwork intake/storage with file validation and private-by-default access.
- Integrate the selected commerce flow, webhooks, idempotency, refunds, taxes, and reconciliation.
- Add auditable campaign ledger behavior without exposing sensitive customer or payment data.
- Complete terms, policies, sponsor agreement, and required professional review.

#### M2 acceptance criteria

- Test-mode purchase, failure, retry, webhook replay, refund, reservation expiry, and reconciliation paths are verified.
- Concurrent buyers cannot oversell one placement.
- Owner can approve/reject artwork and move a sponsor through fulfillment with an audit trail.
- Secrets and private uploads stay server-side/private; logs are privacy-safe.
- Accessibility, security, performance, recovery, and operational runbooks are documented.

### M3 — Physical fulfillment pilot

#### Work packages

- Confirm installer, material, dimensions, artwork specifications, insurance, and care/removal procedures.
- Pilot a small number of placements before broad inventory release.
- Capture approval, production, installation, proof, correction, and removal evidence.
- Reconcile real fulfillment cost and time against pricing assumptions.

#### M3 acceptance criteria

- Pilot sponsors receive exactly the disclosed deliverables.
- Physical installation is safe, legal for the operating jurisdictions, visually acceptable, and documented.
- Pricing and service-level assumptions are updated from measured pilot evidence.
- Failures and remediation paths are reflected in policies and operations.

### M4 — Public launch and campaign operation

#### Work packages

- **WP4.1 — GitHub Pages public prototype:** push the complete repository to the owner-created public remote, validate/build with pinned Node and the frozen pnpm lockfile, deploy only `dist` through GitHub's official Pages artifact workflow, derive Vite's base path from Pages metadata, preserve the owner-entered GitHub Pages custom domain, and leave registrar/Squarespace DNS propagation, final verification, and HTTPS enforcement owner-controlled. This is a public preview of M1, not a revenue-ready launch.
- Connect production domain, hosting, analytics/consent, email, monitoring, and live payments.
- Launch initial inventory in a controlled tranche.
- Publish the content/update cadence and fulfillment proof loop.
- Monitor conversion, errors, disputes, capacity, and claim accuracy.

#### M4 acceptance criteria

- WP4.1's remote `main` matches the reviewed local commit; its Pages workflow passes the repository quality gates, deploys the static artifact, and the reported Pages URL returns the expected application shell/assets. The custom domain is not represented as connected until the owner completes GitHub Pages and DNS verification.
- Production smoke tests and rollback procedures pass.
- Public totals reconcile to the chosen accounting definition.
- Inventory, payment, and fulfillment operations have owners and recovery procedures.
- Launch evidence and residual risks are recorded in `Documentation.md`.

## Cross-milestone validation rules

- Run focused validation before broader validation.
- Record failed commands and the resulting fix before rerunning.
- Treat visual QA, interaction QA, and build/test QA as separate gates.
- Measure before making performance or reach claims.
- Update this plan when an acceptance criterion, validation command, setup assumption, or rollback condition changes.
- Do not declare a milestone complete without an evidence pack in `Documentation.md`.
