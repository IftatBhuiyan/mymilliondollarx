# Direction D — Production Design Specification

Status: **accepted production direction for M1 / WP1.1**

Native reference viewport: **1536 × 1024**

Reference states:

- `design/concepts/direction-d-object-stage.png` — default object stage
- `design/concepts/direction-d-sponsor-detail.png` — selected installed-sponsor detail

This document turns the accepted raster concepts into an implementation contract. Direction D is the product shell. Direction B contributes only the underlying road-pixel arithmetic, and Direction C contributes only the editorial treatment inside story/proof panels. Do not import their page structures or aesthetics into the first viewport.

All sponsor names, logos, amounts, dates, zones, vehicle marks, and media in the reference images are illustrative M1 fixture data. The implementation must source them from data records, never bake them into the canvas or static layout, and must not present them as real public campaign activity.

## 1. Non-negotiable visual outcome

The first viewport is a full-screen black object stage, not a conventional landing page. A white, open-door Model X is the dominant subject and the main navigation surface. The campaign title and arithmetic sit in the upper-left negative space; the claim action sits at upper right; the vehicle occupies the middle and lower-right; a blue perspective road grid recedes beneath it; interaction guidance and the independent-owner disclosure stay at the bottom.

The following must remain true in every interactive state:

1. The vehicle remains visible and inspectable.
2. The amount remaining, percent complete, front runner, and story action remain visible unless a mobile panel temporarily covers them.
3. Available inventory is blue; a selected installed sponsor and its proof panel are amber.
4. Selecting a mark opens a spatially related panel without navigating away from the stage.
5. The visual language stays square, technical, high-contrast, and restrained: no rounded marketing cards, gradients behind copy, glassmorphism, generic hero copy, or decorative dashboard chrome.
6. No Tesla emblem, Carvana emblem, or unapproved sponsor artwork may be introduced. The non-affiliation disclosure remains visible.

## 2. Visible copy lock

### 2.1 Initial first-viewport copy

The initial state may show only the following visible words and data templates. Do not add a tagline, explanatory paragraph, badge, eyebrow, testimonial, navigation label, or second call to action above the fold.

Owner-approved M1 exception: one floating Placement Studio prompt may appear above the fold using **Brand my Model X** and **Put your brand in motion**, paired with one information-icon control for the owner-approved sponsorship explainer. This exception does not authorize other taglines, navigation, badges, testimonials, or marketing copy, and the prompt remains subject to the prototype's concept-only/no-reservation boundary.

| Surface | Exact visible copy | Rule |
| --- | --- | --- |
| Title | `THE` / `MILLION DOLLAR` / `MODEL X` | Forced three-line lockup; render from natural-case source text with CSS uppercase. |
| Remaining | `{remainingCurrency} REMAINING` | Reference fixture: `$879,500 REMAINING`. Use tabular numerals. |
| Completion | `{completionPercent}% COMPLETE` | Reference fixture: `12.05% COMPLETE`. Derive from the same ledger values as remaining. |
| Front runner | `◆ FRONT RUNNER: {paidCompact} · {sponsorName}` | Reference fixture: `◆ FRONT RUNNER: $17,000 · ACR PARTNERS`. The diamond is an icon, not a typed glyph in the accessible name. |
| Story action | `START THE STORY` | Preserve exactly. |
| Claim action | `CLAIM A SPOT` | Preserve exactly. This opens the first available-zone detail when no zone is selected. |
| Social links | `IG`, `TT`, `YT`, `X` | Render only when a real approved destination is configured. Do not render inert link-like text. Accessible names use the full platform names. |
| Available mark | `ZONE {nn}` / `· AVAILABLE ·` / `{priceCompact}` | Reference fixture: `ZONE 07` / `· AVAILABLE ·` / `$25K`. |
| Available callout | `ZONE {nn} · AVAILABLE · {priceCompact}` | Reference fixture: `ZONE 07 · AVAILABLE · $25K`. |
| Interaction rail | `DRAG TO ROTATE · SCROLL TO ZOOM · SELECT A MARK` | Desktop/fine-pointer only. Hide on coarse-pointer devices rather than replacing it with unapproved copy. |
| Disclosure | `Independent owner project.` / `Not affiliated with Tesla or Carvana.` | Preserve exactly and keep visible in the stage. |
| Coordinates | `X -120` / `Y -080`; `X 000` / `Y 000`; `X 120` / `Y 080` | Decorative reference telemetry; mark as `aria-hidden`. |

Visible zone numbers such as `01`, `02`, `04`, `05`, `08`, `09`, and `10` come from zone data. They are not fixed copy and must update with the selected camera side and available inventory.

### 2.2 Selected installed-sponsor copy

The sponsor panel uses the following templates and no extra promotional claims:

| Surface | Exact visible copy/template | Reference fixture |
| --- | --- | --- |
| State label | `ZONE {nn} · INSTALLED` | `ZONE 03 · INSTALLED` |
| Sponsor | `{sponsorName}` | `ACR PARTNERS` |
| Paid amount | `PAID {paidCurrency}` | `PAID $17,000` |
| Description | `{approvedSponsorDescription}` | `The first front-runner on the Million Dollar Model X.` |
| Install metadata | `INSTALLED · {monthYear}` | `INSTALLED · AUG 2026` |
| Proof metadata | `PROOF VERIFIED` | `PROOF VERIFIED` |
| Media action | `WATCH THE STORY` | `WATCH THE STORY` |
| Destination action | `VISIT SPONSOR` | `VISIT SPONSOR` |

`VISIT SPONSOR` renders only for a validated HTTPS destination. The M1 fixture may point to a safe fixture destination, but the control must be omitted when no destination exists; it must never be a dead button.

### 2.3 Selected available-zone copy

The available-zone panel reuses the sponsor-panel geometry with the blue accent and this exact M1 fixture copy:

- `ZONE {nn} · AVAILABLE`
- `{roadPixelCount} ROAD PIXELS`
- `{fullPriceCurrency}`
- `{vehicleLocation}`
- `A prototype placement. Final availability depends on the delivered vehicle and installer approval.`
- `CLAIM A SPOT`

Reference fixture values are `ZONE 07 · AVAILABLE`, `25 ROAD PIXELS`, `$25,000`, and `FRONT PASSENGER DOOR`. These values must come from the zone record.

### 2.4 Story state copy

The story panel may use the following interface chrome:

- `START THE STORY`
- `EPISODE {current} OF {total}`
- `PREVIOUS`
- `NEXT`
- `WATCH`

For the M1 Episode 0 fixture, the exact approved prototype copy is:

- Title: `WHY THIS MODEL X?`
- Body: `This prototype explores how one privately owned Model X could become a finite map of 1,000 road pixels, paired with sponsor stories and placement proof.`

All later episode titles, summaries, dates, captions, and media must be explicit fixture data or owner-approved content. Do not have the implementation invent campaign history, reach, sponsor outcomes, or owner biography.

### 2.5 Inquiry and confirmation copy

The inquiry state is local and non-transmitting in M1. Use exactly:

- Heading: `CLAIM A SPOT`
- Context: `ZONE {nn} · {fullPriceCurrency}`
- Field labels: `Name`, `Email`, `Brand or company`, `Website (optional)`, `Proposed artwork or message`
- Submit action: `SUBMIT INQUIRY`
- Validation: `Enter your name.`, `Enter a valid email.`, `Enter a brand or company.`, and `Describe the proposed artwork or message.`
- Confirmation heading: `INQUIRY READY`
- Confirmation body: `This prototype did not send or save your information. No payment was taken.`
- Confirmation action: `BACK TO THE CAR`

Keep form values in component memory only. Do not use local storage, cookies, analytics, a network request, or a file upload in M1. Clear personal fields when the confirmation is dismissed or the page reloads.

### 2.6 Copy mechanics

- Store copy in natural case and apply `text-transform: uppercase` to interface labels.
- Keep sponsor descriptions and story body copy in sentence case.
- Use `font-variant-numeric: tabular-nums` on prices, percentages, zone numbers, episode counts, dates, and coordinates.
- Use `text-wrap: balance` for the title and panel headings; use `text-wrap: pretty` for the sponsor/story descriptions.
- Never show `BUY`, `CHECKOUT`, `PAY NOW`, guaranteed reach, guaranteed results, or a live-payment implication in M1.

## 3. Design tokens

The raster references do not contain source design-token or font metadata. The values below are the deterministic production lock chosen to reproduce their appearance. Use OKLCH tokens in CSS; the parenthetical hex values are inspection references only.

### 3.1 Color

| Token | CSS value | Use |
| --- | --- | --- |
| `--color-stage` | `oklch(0 0 0)` (`#000000`) | Page and WebGL clear color. |
| `--color-panel` | `oklch(0.121 0.004 245.473 / 0.96)` (`#050607`) | Detail panels and floating labels. |
| `--color-panel-solid` | `oklch(0.121 0.004 245.473)` | Reduced-transparency panel. |
| `--color-text` | `oklch(0.976 0 0)` (`#f7f7f7`) | Primary type and icons. |
| `--color-text-muted` | `oklch(0.718 0.002 247.848)` (`#a3a4a5`) | Disclosure and secondary copy; 8.41:1 on black. |
| `--color-rail` | `oklch(0.514 0.002 286.345)` (`#676768`) | Progress remainder, dormant zone outlines, and dividers; not paragraph text on black. |
| `--color-blue` | `oklch(0.579 0.223 263.501)` (`#2f6cfb`) | Available inventory, main CTA outline/text, completion value, focus accent, and grid. This fidelity-adjusted blue passes WCAG AA against both black and white. |
| `--color-blue-dim` | `oklch(0.579 0.223 263.501 / 0.28)` | Grid lines and inactive available-zone fill. |
| `--color-amber` | `oklch(0.810 0.135 85.770)` (`#e8ba4d`) | Selected installed sponsor, panel border, connector, and proof treatment. Use on dark backing only. |
| `--color-amber-bright` | `oklch(0.870 0.116 91.627)` (`#f0d277`) | Front-runner and small amber text on black. |
| `--color-image-outline` | `oklch(1 0 0 / 0.10)` | Inset 1 px outline on dark-mode media. |
| `--color-scrim` | `oklch(0 0 0 / 0.72)` | Media poster overlay and mobile modal scrim. |

Accent rules:

- Blue identifies available/selectable inventory; amber identifies a selected installed sponsor and verified proof. Do not swap these meanings.
- Never set amber text directly on the white vehicle. Give amber labels a panel backing and give selected mesh outlines a 2 px black under-stroke or shadow so the state survives light paint.
- Do not use color alone: available marks are dashed and labeled; installed marks contain artwork/name; reserved marks are neutral hatched and labeled `RESERVED`.
- Preserve the vehicle's physical red tail/brake details as model material, not as an interface accent.

### 3.2 Typography

Use self-hosted `.woff2` files when the font-license and asset gate is complete. Do not synthesize missing weights.

```css
--font-display: "Barlow Condensed", "Arial Narrow", "Roboto Condensed", sans-serif;
--font-ui: "Inter", "Helvetica Neue", Arial, sans-serif;
--font-mono: "IBM Plex Mono", "SFMono-Regular", Consolas, monospace;
font-synthesis: none;
```

| Role | Desktop specification | Use |
| --- | --- | --- |
| Display title | `64px / 0.92`, weight `800`, tracking `-0.025em` | Forced three-line title. |
| HUD amount | `26px / 1.05`, weight `700`, tracking `0.015em` | Remaining amount. |
| HUD status | `20px / 1.2`, weight `600`, tracking `0.035em` | Completion. |
| Eyebrow | `14px / 1.25`, weight `600`, tracking `0.075em` | Front runner and panel state. |
| Primary button | `18px / 1`, weight `600`, tracking `0.075em` | Claim, story, and panel actions. |
| Panel sponsor | `26px / 1.05`, weight `700`, tracking `0.015em` | Sponsor name. |
| Panel value | `17px / 1.2`, weight `600`, tracking `0.045em` | Paid amount and available price. |
| Body | `16px / 1.5`, weight `400`, tracking `0` | Descriptions and form values. |
| Meta | `13px / 1.25`, weight `600`, tracking `0.055em` | Install/proof metadata. |
| Telemetry | `13px / 1.35`, weight `500`, tracking `0.10em` | Coordinates, callouts, and interaction rail. |
| Disclosure | `14px / 1.3`, weight `400`, tracking `0` | Non-affiliation text. |

Apply root font smoothing once. Inputs stay at `16px` on mobile to prevent iOS focus zoom. Labels and buttons remain single-line; truncate a sponsor name only when its full value is available in the opened panel and accessible name.

### 3.3 Geometry, spacing, and motion

| Token | Value |
| --- | --- |
| Base spacing | `4px` |
| Desktop stage inset | `30px` |
| Panel padding | `20px` |
| Hairline | `1px` |
| Control height | `50px` desktop, `48px` mobile |
| Desktop panel width | `357px` |
| Corner radius | `0` for panels/buttons; `2px` only for media clipping; circular only for hotspot/play controls |
| Fast transition | `150ms cubic-bezier(0.2, 0, 0, 1)` |
| Standard transition | `220ms cubic-bezier(0.2, 0, 0, 1)` |
| Panel transition | `transform, opacity` only; `12px` travel maximum |
| Button press | `scale(0.96)` with an interruptible 150 ms transform transition |

Do not use `transition: all`. Do not animate the default HUD on page load. Contextual icon swaps use opacity `0→1`, scale `0.25→1`, and blur `4px→0`, with no bounce. Add `will-change` only after measured first-frame stutter and only for `transform`, `opacity`, or `filter`.

## 4. Native 1536 × 1024 layout

Coordinates are target boxes measured from the accepted raster. A tolerance of ±8 px is acceptable for rasterization and font metrics; the car may vary by ±2% while the optimized model is reconciled.

| Element | Target box `(x, y, w, h)` | Notes |
| --- | --- | --- |
| Stage | `(0, 0, 1536, 1024)` | Black, full bleed, `100svh`. |
| Title lockup | `(30, 30, 430, 188)` | Three forced lines; left aligned. |
| Progress track | `(30, 234, 385, 5)` | Blue paid segment over neutral remainder. |
| Remaining | `(30, 266, 330, 30)` | Baseline must align with the title column. |
| Completion | `(30, 302, 250, 26)` | Blue. |
| Front runner | `(30, 338, 410, 22)` | Amber bright; one line. |
| Start story | `(30, 373, 257, 50)` | 1 px blue outline, square corners. |
| Claim action | `(1079, 28, 213, 51)` | Upper-right; blue outline. |
| Social group | `(1328, 40, 178, 32)` | Four 40 px minimum desktop hit areas with 4 px gap. |
| Vehicle visual bounds | `(140, 135, 1260, 675)` | Default front-left three-quarter composition; do not center geometrically. |
| Available callout | `(804, 760, 220, 36)` | Blue panel, connected vertically to selected available mark. |
| Left coordinates | `(83, 845, 70, 36)` | Amber, decorative. |
| Center coordinates | `(742, 868, 55, 65)` | Amber, decorative; plus/crosshair below. |
| Right coordinates | `(1432, 845, 72, 36)` | Amber, decorative. |
| Disclosure | `(30, 944, 285, 40)` | Two lines, muted. |
| Interaction rail | `(468, 937, 598, 52)` | Centered bottom, bracket corners, no filled background. |
| Sponsor/detail panel | `(30, 445, 357, 525)` | Amber 1 px outline, nearly opaque black. |

### 4.1 Default-stage layering

Use this back-to-front order:

1. black clear color;
2. sparse blue/amber horizon lights;
3. perspective road grid and shadow receiver;
4. vehicle and decals;
5. projected/DOM hotspot markers and connector lines;
6. fixed HUD, top actions, disclosure, coordinates, and interaction rail;
7. open story/sponsor/available/inquiry panel;
8. focus rings and native media controls.

The title and HUD must remain HTML, never WebGL texture text. The vehicle may pass visually behind panels, but no critical HTML copy may sit beneath the model or canvas.

### 4.2 Sponsor panel anatomy

Inside the `357 × 525` panel:

- `20px` inset on every side.
- State label at the top; close control at the top-right with a `44 × 44px` hit area.
- `12px` from state label to sponsor name; `6px` to paid amount; `10px` to description.
- Media poster is `317px` wide with `aspect-ratio: 3 / 2`, `object-fit: cover`, `2px` clipping radius, and an inset `1px solid oklch(1 0 0 / 0.10)` outline.
- A centered `60px` circular play control sits over a `--color-scrim` media overlay; shift the triangle `2px` toward inline-end for optical centering.
- Metadata is a two-column row below media: install date at start, proof state at end.
- `WATCH THE STORY` is a full-width, `46px` amber-outline button.
- `VISIT SPONSOR` is centered beneath it as a text action.
- Connect the panel's inline-end edge to the selected vehicle mark with a one-pixel amber line and endpoint dot. Recalculate on camera movement; never draw through panel text.

The available and inquiry states reuse this panel, replacing amber with blue. The story state may grow to `620px` high if content requires it, but its top edge remains at `445px` and it becomes internally scrollable rather than moving the HUD.

## 5. Component and state inventory

| Component | Required states and behavior |
| --- | --- |
| `StageShell` | loading, interactive, static-fallback; owns layout and mode, not campaign arithmetic. |
| `CampaignHud` | default; counter update; preserves title, remaining, completion, front runner, and story action. |
| `CampaignProgress` | paid segment and remaining rail derived from canonical fixture ledger; clamps to `0–100%`. |
| `ClaimSpotAction` | no selection → opens first available zone; selected available zone → opens its inquiry. |
| `SocialLinks` | configured links only; omitted rather than disabled when no approved URL exists. |
| `VehicleStage` | loading poster, WebGL model, WebGL failure/static poster, drag/zoom, selected-camera framing. |
| `VehicleMark` | `available`, `reserved`, `installed`, `selected`, `hovered`, `focused`, and occluded. |
| `ZoneCallout` | hidden, available-blue, installed-amber; tracks its projected vehicle anchor without jitter. |
| `InteractionRail` | fine-pointer desktop only; decorative brackets are hidden from assistive technology. |
| `Disclosure` | always visible on the default desktop stage; remains reachable and visible on mobile. |
| `DetailPanel` | closed, available detail, sponsor detail, story, inquiry, inquiry confirmation. Only one panel state is open at a time. |
| `SponsorMedia` | poster, user-requested loading, playing, paused, unavailable; never autoplay. |
| `AccessibleZoneList` | semantic buttons in stable numeric order; mirrors canvas selection and provides full operation without WebGL or pointer input. |

### 5.1 Mark treatment

- **Available:** translucent blue plane, 1 px dashed blue perimeter, zone number/state/price; hover/focus increases fill opacity and outline to 2 px.
- **Reserved:** neutral translucent plane, 1 px dashed neutral perimeter, diagonal hatch, `ZONE {nn} · RESERVED`; no claim action and excluded from paid total.
- **Installed:** approved artwork/name on the mapped surface; no selection box at rest. On hover/focus, reveal a thin amber perimeter.
- **Selected installed:** 2 px amber perimeter over a 2 px black under-stroke, amber endpoint, connector, and sponsor panel.
- **Occluded/back-facing:** do not show a floating marker through the vehicle. Keep the corresponding semantic zone button in the accessible list.
- **Unsafe/unmeasured:** never render as available inventory. Sensor, camera, light, glass, plate, seam, charge-port, handle, and moving-door clearances remain unselectable.

### 5.2 State transitions and focus

- Selecting a mark opens the matching panel in `220ms` with opacity and a maximum `12px` translation. Closing uses `150ms` and returns focus to the invoking mark/list button.
- Selecting a second mark retargets the open panel and connector without first closing the panel.
- While story or inquiry is open, the panel receives focus and the covered background controls become inert on mobile. On desktop, the stage remains draggable but panel keyboard focus must not leak unexpectedly.
- URL state may encode a non-sensitive zone or sponsor slug. Never put form values or personal data in the URL.
- Back/Escape closes the current nested state in order: confirmation → inquiry → available detail → stage, or story → stage.

## 6. Icon inventory

Use a single inline-SVG set with `currentColor`, square view boxes, round line caps where stroked, and no icon-font dependency.

| Icon | Geometry | Use/accessibility |
| --- | --- | --- |
| Play | Filled right triangle, `14px` in buttons and `20px` in media | Shift `2px` inline-end; decorative inside a labeled control. |
| Front-runner diamond | Filled `8 × 8px` square rotated 45° | Decorative; omit from accessible name. |
| Close | Two diagonal strokes, `18px` | Button accessible name: `Close panel`. |
| Arrow right | `16px`, 1.5 px stroke | `WATCH THE STORY`; decorative inside labeled button. |
| External link | `14px`, 1.5 px stroke | `VISIT SPONSOR`; accessible name announces the destination opens separately. |
| Install/date | `14px` clock/calendar hybrid | Decorative beside install metadata. |
| Shield check | `14px` outline | Decorative beside `PROOF VERIFIED`; text carries the meaning. |
| Hotspot target | 24 px outer ring, 8 px inner ring, 4 px center dot | Selected mark; visible focus is applied to the owning button. |
| Coordinate plus | Two 12 px orthogonal strokes | Decorative, `aria-hidden`. |
| Bracket corners | Four independent 12 px L strokes | Decorative frame around interaction rail. |

Every interactive icon sits inside at least a `40 × 40px` desktop hit area and a `44 × 44px` touch hit area. Hit areas must not overlap.

## 7. Media treatment

- Load a poster image first; defer video module/embed loading until `WATCH` or the play control is activated.
- Use `aspect-ratio: 3 / 2` and `object-fit: cover`; keep the sponsor mark and installation action inside the central 80% safe area.
- Add the required inset pure-white 10% outline. Do not tint the media outline blue, amber, or gray.
- No autoplay, background audio, looping sponsor video, or sound-on hover.
- Once playing, expose native or equivalently accessible play/pause, seek, volume, captions, and fullscreen controls. Captions are required for spoken content.
- Poster alternative text identifies the documented action, not the sponsor marketing claim. A purely duplicative poster inside a fully labeled media button uses empty alt text.
- A missing/unapproved video keeps the poster and removes the play action; do not show a dead play icon.
- Sponsor destination links use `rel="noopener noreferrer sponsored"`. Do not load destination tracking pixels on the stage.

## 8. 3D scene and composition

### 8.1 Asset normalization

- Normalize the optimized vehicle root so its longitudinal bounding-box length is `4` scene units, its wheel contact plane is `y = 0`, and its center is at the origin.
- Preserve the supplied open falcon-wing-door silhouette. Do not force doors closed or distort the vehicle merely to match the raster.
- Remove manufacturer emblems from the M1 derivative if the source includes them. Keep the original owner download untouched.
- Use separate named anchors for zones and sponsor marks. Place decal geometry `2–4mm` in normalized real-world equivalent above the body or use polygon offset to prevent z-fighting.

### 8.2 Camera

- Perspective camera, `30°` vertical field of view, near `0.1`, far `100`.
- Initial visual is a front-left three-quarter view with the nose pointing toward screen-left. Target the cabin beltline, not the geometric center of the full open-door bounds.
- At `1536 × 1024`, the projected car occupies approximately `82%` of viewport width and `66%` of viewport height. Wheel contact sits near `78%` of viewport height. The highest open door sits near `14%`.
- Bias the default vehicle center to approximately `(52% viewport width, 52% viewport height)` so the upper-left HUD remains in clean negative space.
- When the desktop left panel opens, shift the composition approximately `8vw` toward screen-right while retaining the selected mark in view. Animate only the camera target, not the panel and entire scene together.
- Permit full yaw inspection, constrain pitch to a shallow `60–88°` polar range, clamp zoom to preserve the entire vehicle between roughly `70–92%` of viewport width, and enable damping. Do not allow the camera below the floor.

Raw camera position depends on the imported asset axes. After normalization, `[6.8, 2.8, 8.8]` looking at `[0, 0.65, 0]` is the calibration starting point, not a fidelity substitute for the projected bounds above.

### 8.3 Lighting and materials

- Use a neutral studio environment with a broad upper-front key, a low cool fill, and a controlled upper-rear rim. Relative intensity target: key `1.0`, fill `0.25`, rim `0.7`.
- Preserve white paint as dimensional silver-white, with readable door/hood curvature and black glass/trim separation. Avoid clipping paint to featureless white.
- Use ACES tone mapping, sRGB output, and an initial exposure in the `0.9–1.05` range; tune against the raster on the target development display.
- Use soft contact shadows under all four tires, approximately `55%` opacity with broad blur. No floating wheels or hard game-like shadow edges.
- Keep red calipers/tail lamps subordinate. Do not add colored bloom or animated light sweeps.

### 8.4 Floor and background

- The floor is a deep-black horizontal receiver with a perspective grid in `--color-blue-dim`. Major lines occur every fifth cell and may reach `45%` blue opacity near the foreground; minor lines remain below `22%`.
- Fade the grid toward black at the horizon and all outer edges. It must support, not compete with, the white car.
- Add sparse one- to three-pixel blue and amber horizon lights around `40–48%` viewport height. They remain static and non-semantic.
- Coordinate labels and the center crosshair are HTML/SVG overlays aligned to the floor perspective; do not rely on blurry WebGL text.

### 8.5 Interaction and performance behavior

- Drag rotates; wheel zooms only while the pointer is over the stage and must not trap normal page scrolling when the page has overflow.
- Optional idle rotation may begin only after asset load and `4s` without input, at no more than `2°/s`; it stops immediately on focus, hover, drag, panel open, document hidden, or reduced-motion preference.
- Raycast only selectable zone meshes/layers. Cache normalized anchors and avoid per-frame React state updates.
- Project DOM markers on the render loop without layout thrash; suppress occluded and back-facing markers.
- If WebGL or the model fails, retain the same HTML HUD and show an optimized static poster of the accepted three-quarter composition plus the semantic zone list.

## 9. Responsive rules

### 9.1 Large desktop: `≥1200px`

- Follow the native coordinate map proportionally, capped at the `30px` stage inset.
- Left HUD width: `430px`; detail panel width: `357px`.
- Keep claim action and configured social links on one top row.
- Use the full interaction rail and coordinate telemetry.

### 9.2 Compact desktop/tablet: `768–1199px`

- Stage inset becomes `24px`; title becomes `clamp(48px, 5.2vw, 58px)`.
- Keep a `360px` HUD and `340px` left panel when space permits.
- Reframe the vehicle down and toward inline-end so no hotspot sits under the HUD.
- Hide the side coordinate labels before hiding the disclosure or campaign arithmetic.
- Keep the claim action visible. Configured social links may move below it as one row.

### 9.3 Mobile: `<768px`

- Use `100svh` with a minimum stage height of `720px`; stage inset is `16px` plus safe-area insets.
- Title size is `clamp(34px, 9vw, 44px)` with the same forced three lines. The claim action is `132–148px` wide at upper right; fit it in the negative space beside the title. Configured social links sit below the claim action or are omitted when unconfigured.
- Stack remaining, completion, front runner, and story action below the title. Remaining is `22px`; completion is `17px`; the front-runner line may wrap once.
- Reframe the car beneath the HUD. Target roughly `110–125vw` projected width and keep the selected side/hotspot in view; horizontal clipping is acceptable, wheel and selected zone clipping is not.
- Hide the desktop interaction rail on coarse pointers. Do not replace its visible copy. Retain native one-finger rotate and two-finger pinch zoom.
- Detail, story, and inquiry states become a bottom sheet: `inset-inline: 0`, `inset-block-end: 0`, `max-height: min(72svh, 680px)`, `16px` internal padding, square top corners, and internal scroll. A black scrim separates it from the stage.
- Preserve a visible drag handle only if it is non-interactive; the close button remains the explicit control.
- Move the two-line disclosure to the bottom safe area when the sheet is closed and keep it inside the document immediately after the stage when the sheet is open.
- All form controls and buttons are at least `48px` high; inputs render at `16px`.

At `320px` CSS width, the layout must not create horizontal page scrolling. At `200%` zoom and up to `400%` browser zoom, text and controls must reflow into the document rather than being clipped by a fixed-height canvas.

## 10. Accessibility and reduced motion

- The canvas is supplementary. Give the vehicle stage a concise accessible label, and expose every zone through `AccessibleZoneList` buttons with name, status, price, location, and selected state.
- Keep DOM reading order: title → progress → front runner → story → claim → zone list → open detail panel → disclosure/social destinations.
- Canvas markers and accessible-list buttons share one selection store. Keyboard users can select every mark without rotating the car.
- Use `:focus-visible` with a `2px` `--color-text` inner outline plus a `2px` `--color-blue` outer offset on dark UI. On the white vehicle, use the black under-stroke plus blue/amber state outline.
- Installed, available, and reserved states include text and shape/pattern differences, not color alone.
- Panel open/close announces the panel heading, traps focus only for modal mobile sheets, closes on Escape, and restores focus to the invoking control.
- Dynamic counter changes use a single polite live region only when a user action changes the fixture ledger; do not announce animation frames or initial hydration.
- Meet WCAG 2 AA contrast. `--color-amber` is restricted to dark surfaces; muted gray is not used below its approved contrast; blue labels on variable vehicle paint receive a dark backing/under-stroke.
- Media has captions, visible controls, no autoplay, and no motion/sound on hover.
- Do not disable pinch zoom or set `maximum-scale=1`.

Under `prefers-reduced-motion: reduce`:

- disable idle rotation, camera easing, parallax, horizon-light movement, and decorative entrance sequences;
- make drag/zoom respond directly without inertial damping;
- switch panel/icon state in at most a `100ms` opacity fade with no translation, scale, or blur;
- keep the perspective grid static;
- retain the static vehicle poster immediately while the 3D asset loads and as the WebGL fallback.

Under `prefers-reduced-transparency: reduce` where supported, use `--color-panel-solid` and remove background blur. The design does not depend on transparency for hierarchy.

## 11. Fidelity acceptance checklist

### First viewport

- [ ] The render is checked at exactly `1536 × 1024` against both accepted PNGs.
- [ ] The title has the exact three-line lockup and no added above-the-fold marketing copy.
- [ ] The progress track begins at `(30, 234)`, and all arithmetic is data-derived and internally consistent.
- [ ] Remaining, completion, front runner, story action, claim action, disclosure, and interaction rail match the target hierarchy.
- [ ] The car is the dominant object, uses the open-door silhouette, fills the target bounds, and keeps the upper-left HUD in negative space.
- [ ] No manufacturer emblem or unapproved mark has been added.
- [ ] The floor grid, horizon lights, coordinates, and telemetry remain subordinate to the car.

### Inventory and panels

- [ ] Available zones are blue/dashed/labeled; installed sponsors are artwork/name based; selected installed state is amber and spatially connected.
- [ ] Zone positions come from named data/anchors and disappear when occluded rather than showing through the car.
- [ ] Sponsor panel matches the `357 × 525` target, internal spacing, media crop, metadata row, and two actions.
- [ ] Available, story, inquiry, confirmation, and close/restore-focus states all work without leaving the stage.
- [ ] No visible control is inert; unconfigured social or sponsor destinations are omitted.
- [ ] Inquiry validation and confirmation perform no network request and retain no personal data.

### Media, motion, and 3D

- [ ] Poster renders before deferred media; video never autoplays and captions/controls are available.
- [ ] Camera framing matches the projected-bounds guidance in default and panel-open states.
- [ ] White paint retains detail, black glass/trim remains separated, and contact shadows ground all wheels.
- [ ] Drag, zoom, panel retargeting, connector tracking, and occlusion remain stable at the documented frame-rate budget.
- [ ] No `transition: all`; button press is `0.96`; first render does not animate the HUD.
- [ ] Static poster plus semantic zones works when the optimized asset or WebGL is unavailable.

### Responsive and accessibility

- [ ] Desktop and mobile preserve the same object-first hierarchy rather than becoming a long generic landing page.
- [ ] Mobile bottom sheets, safe areas, `48px` controls, `16px` inputs, and no horizontal overflow are verified.
- [ ] Every zone and action is keyboard- and screen-reader-operable outside the canvas.
- [ ] Focus is visible, panel focus restores correctly, Escape/back nesting works, and no pointer gesture traps page navigation.
- [ ] Reduced-motion and reduced-transparency modes retain full content and functionality.
- [ ] Contrast, zoom/reflow, captions, and color-independent state cues pass focused accessibility validation.

Any intentional deviation from this specification must be documented with a side-by-side render, reason, and acceptance decision before it replaces Direction D as the fidelity baseline.

## 12. Owner-approved light studio and unpublished-inventory addendum

This addendum supersedes the earlier dark-matrix palette and fixture-marker presentation for the current M1 browser build while preserving Direction D's object-first hierarchy, typography roles, open/closed vehicle control, story panel, and interaction model.

- Use a cool off-white page and WebGL studio rather than black/charcoal. The deep-blue Model X remains the dominant object, grounded by a restrained cool-gray contact shadow and very light environment reflections.
- Render verified main upholstery and headliner materials in warm cream/white. Keep dash, carpet, controls, glass, pillars, tire rubber, wheel metal, lamp housings, and body paint semantically separate; never blanket-recolor the cabin or entire model.
- Use exact lens/reflector materials for bright but non-blooming front lamps and distinct red rear lamps. Gray source defaults are not an accepted final treatment for lights, pillars, tires, or wheel overlays.
- Give wheels visual weight through black rubber, dark gunmetal rims, readable rotor/caliper separation, and sufficient light/dark contrast. Do not change wheel dimensions merely to hide a material problem.
- Do not render numbered vehicle markers, coordinate telemetry, fixture totals, a sponsor leader, or a Claim action while inventory is unpublished. They were provisional visualization data, not panel-bound inventory.
- The public status copy is `Placement map in development` and `Placement inventory is not yet published`. A future release may restore real inventory only after every spot binds to a measured named vehicle panel or durable decal/UV coordinate.
- Provide a discoverable hash-routed Credits page naming both model revisions, the creator, original Sketchfab sources, CC BY 4.0, modifications, creative-visualization limitation, and non-affiliation.
- Light-mode semantic colors and contrast evidence live in `src/styles.css` and `Documentation.md`; do not reintroduce dark islands in controls, panels, form fields, status areas, or page/footer backgrounds except for intentional transparent scrims and media-play controls.
