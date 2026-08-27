# Million Dollar Model X — Product Brief

## Product goal

Create a public internet campaign around the owner's newly purchased Tesla Model X: sell clearly defined sponsorship placements on the physical vehicle and pair each placement with a digital presence, continuing until the campaign records $1,000,000 in gross sponsorship sales.

The product should turn one personally owned car into a transparent, participatory advertising artifact and an ongoing story people want to follow—not merely a page that accepts money for arbitrary logo uploads.

## Exact user intent

- The owner is purchasing a Tesla Model X from Carvana.
- The inspiration is the Million Dollar Homepage pattern and the recent Million Dollar Toilet campaign shown in the supplied X search screenshot.
- The owner wants a distinct personal version: a “million-dollar Model X.”
- The experience should clearly belong to the same “million-dollar site” genre as https://milliondollartoilet.com/: an immersive object-first experience with a visible remaining total, interactive sponsor placements, and campaign media—not a conventional automotive landing page.
- Four meaningfully different concepts were compared. Direction D, the Interactive Object Stage, is the accepted M1 production direction; its implementation contract lives in `design/ProductionDesignSpec.md`.
- A later visual redesign is saved as **FSD Visuals** in `design/FSD-Visuals.md`. It remains a future original animated driving-world concept; it is separate from the current static light-studio polish pass.
- For the current 3D presentation, match the quality characteristics of the owner-supplied Sketchfab preview through controlled reflections, readable glass/trim/interior, grounded shadows, and a deep-blue campaign body finish. Present the vehicle in an owner-approved seamless white void: canvas, background, and shadow receiver must be one white color with no visible horizon or floor rectangle; only the car's soft transparent shadow should reveal grounding. Use cream/white upholstery and support both the open-door source and the separately supplied closed-door source through an explicit view control.
- The current numbered vehicle markers were provisional visualization coordinates, not verified panel-bound inventory. Do not render them or present the fixture inventory as real. A future placement map must attach each spot to a measured, named body surface or durable decal/UV coordinate before publication.
- The M1 prototype should include a separate local-only **Placement Studio** where a prospective sponsor can add image or text branding to an orbitable and zoomable 3D vehicle preview, then directly drag the mark on the car, resize it from a visible corner handle, rotate it from a distinct rotation handle, compare estimated occupied area and cost, and undo or remove edits. The Studio must expose explicit **Move car** and **Move branding** modes so orbit/zoom gestures and placement-edit gestures cannot conflict. Inspector size/rotation inputs may remain as optional precision and accessibility fallbacks, but they are not the primary placement interaction. It is a proposal composer, not a published inventory map, print template, reservation, or checkout.
- The Studio must not use a panel or surface dropdown. Treat the eligible painted/body exterior as one open 3D placement canvas: in **Move branding**, a visitor points directly at any eligible exterior location, the app raycasts that hit into a stable free-surface anchor, and the artwork/text projection follows the local surface across supported curves and corners. Glass, lamps, wheels/tires/brakes, and sensor/camera regions are ineligible and must reject placement rather than accept a misleading anchor.
- For image/icon branding, the Studio must decode and render the visitor's actual selected local PNG, JPEG, or WebP on the conceptual 3D placement while preserving its aspect ratio and any supported transparency. Invalid type, MIME mismatch, files over the documented `5 MB` limit, and corrupt/undecodable images must be rejected with an accessible error and must never create a placement. Artwork remains in this browser tab only; temporary object URLs must be revoked when artwork is replaced, its placement is deleted or cleared, or the Studio unmounts.
- Draft Studio artwork must never appear on the main campaign car automatically. After owner and installer review, an explicitly accepted placement should render from the identical approved free-surface anchor and projection record used by the Studio: model revision, mesh/primitive key, triangle/barycentric hit, object-local point and normal/tangent basis, requested physical width/height, rotation, and projector/decal parameters. The campaign path must not remap the anchor to a named panel, reset it to a default spot, or approximate it in screen space. Rejected, pending, and draft artwork must remain private.
- Both the main campaign stage and Placement Studio must permit materially closer user-controlled zoom than the whole-vehicle presentation framing so a visitor can inspect small branding, lamp, glass, trim, and panel details. Close zoom may intentionally crop the silhouette at the viewport edge, but it must not let the camera enter the vehicle or cause near-plane slicing, broken surfaces, or an unrecoverable camera state.
- The M1 free-surface anchor schema is calibrated to the closed-door GLB only. The public viewer still supports open- and closed-door inspection, but an explicit local-demo placement switches to and renders on the closed view; the open view remains unbranded. Do not approximate or transfer a closed-model mesh/triangle anchor onto the independently structured open model. Open-model placement requires its own measured/versioned anchor contract in a later work package.
- Keep the 12-month Season 1 term as the default Studio estimate and add a separate provisional **Permanent campaign placement** planning option. Permanent planning prices sponsorship by physical mark area from `$50,000` to `$100,000`, with production estimated separately. “Permanent” means only for the operational life of this specific campaign vehicle and owner project—not forever and not a transferable lifetime guarantee. The written agreement may end or alter display after vehicle sale/transfer, retirement, repaint or rewrap, total loss, campaign closure, maintenance, damage, or required removal/replacement; any relocation, replacement, downtime, credit, or exception must be defined in that agreement.
- The campaign stage should expose the owner's TikTok, Instagram, X, and public email contact as a compact social/contact rail immediately left of the open/closed vehicle-view control. Links must be accessible, direct, and free of tracking or embedded third-party widgets.
- The campaign stage should include one subtle floating link to the local Placement Studio with the primary phrase **Brand my Model X** and secondary line **Put your brand in motion.** It is a discoverability prompt for the concept-only Studio—not an offer, approval, reservation, payment action, or promise of vehicle exposure. It must remain secondary to the 3D car and campaign arithmetic, preserve orbit/zoom interaction outside its own hit area, and become static under reduced-motion preferences.
- The floating campaign prompt should include a separate information control that explains the planned deep-blue wrap, eligible brand graphics, human content review, the default 12-month planning term, the campaign-specific meaning and end conditions of a Permanent placement, the `$1,000,000` gross-sponsorship goal, and direct email contact for a written custom agreement. “Whatever they want” is always bounded by owner review plus prohibitions on profanity, hate, harassment, illegality, deception, infringement, unsafe placement, and material the owner cannot responsibly display.

## Working campaign hypothesis

Sponsors buy a named, finite placement on a visual map of the Model X. An approved sponsor receives:

1. a physical logo/decal placement on the real vehicle for a disclosed term;
2. a corresponding clickable placement in the website's digital vehicle map;
3. inclusion in the public sponsor ledger and campaign total; and
4. campaign content or proof appropriate to the purchased tier.

This hypothesis is not final. Placement duration, pricing, production, content obligations, and whether physical and digital inventory are always bundled must be decided before checkout is enabled.

## Primary audiences

- Internet-native founders and brands that value cultural novelty and public participation.
- Local businesses that want a visible placement tied to the owner's real-world driving area.
- Larger brands seeking a small number of high-visibility hero placements or content packages.
- Spectators who follow the live progress, share the story, and make the campaign culturally relevant even if they never buy.

## Required product surfaces

- A compelling, object-first public experience that immediately explains the million-dollar experiment.
- A rotatable/inspectable 3D Model X as the main stage. Sponsor marks and hotspots return only after they can be anchored to verified vehicle surfaces.
- An eventual interactive vehicle inventory showing sold, reserved, and available placements; M1 must clearly state that placement inventory is not yet published.
- Placement detail with price, physical dimensions/location, term, included benefits, and restrictions.
- A local proposal applicator that treats eligible exterior body paint as one open raycast placement canvas with no panel/surface selector; it supports free-surface anchors, projection-conforming move/resize/rotation across supported curves and corners, decoded local PNG/JPEG/WebP previews, and live provisional size, duration, production, and price estimates based on requested physical dimensions. Side inputs are optional precision/accessibility fallbacks, and artwork must remain in memory and leave the browser only in a later explicitly approved workflow.
- Sponsor application, artwork submission, review, payment, and confirmation flow.
- A transparent campaign counter and sponsor ledger with defined accounting rules.
- Proof-of-placement and campaign update content.
- Terms, privacy, content standards, refund/cancellation policy, and non-affiliation disclosures.
- An owner/admin workflow for inventory, approvals, artwork, payment state, production, and fulfillment.

## Product principles

- **The car is the product.** The vehicle and its evolving physical appearance should remain the main visual subject.
- **The genre should be obvious.** The amount remaining, percent complete, leading sponsor, simple premise, and evolving sponsored object should be understood without scrolling through a conventional marketing page.
- **Media completes the placement.** A sponsor spot should open its story, paid amount, description, and proof/content—not merely link an isolated logo.
- **Radical clarity.** Define what the $1,000,000 total measures and never imply impressions, reach, or sponsor outcomes that have not been measured.
- **Finite inventory.** Every placement must map to a real, named surface with a consistent pricing rule.
- **Human curation.** Payment does not guarantee acceptance of unsafe, illegal, hateful, infringing, deceptive, or visually unusable artwork.
- **Proof over hype.** Show fulfillment evidence, campaign updates, and corrections openly.
- **A story worth sharing.** The experience should make visitors curious about the journey from a clean Model X to a completed million-dollar artifact.
- **Owner privacy by design.** Do not publish home location, VIN, title, purchase documents, live location, travel routines, or unredacted personal information.

## Non-goals for the initial release

- Claiming affiliation, endorsement, or partnership with Tesla or Carvana.
- Presenting a future cinematic driving visualization as actual FSD, Autopilot, sensor, navigation, safety, or vehicle-connected functionality.
- Selling equity, securities, tokens, NFTs, or investment returns.
- Promising specific impressions, clicks, leads, sales, or earned-media coverage without substantiated measurement.
- Enabling unreviewed public uploads to appear immediately on the vehicle or public site.
- Building a full ad exchange or self-serve marketing platform before the core campaign is validated.
- Shipping a generic luxury-car landing page where the 3D car, progress, and sponsor spots are secondary.
- Collecting payment before inventory rules, fulfillment terms, review standards, refunds, taxes, and required disclosures are ready.
- Transmitting or retaining sponsor-inquiry personal data in the M1 prototype; the prototype form confirms locally, then clears its in-memory values.
- Connecting a database, CMS, analytics provider, email service, payment provider, or a public deployment that implies production commerce in M1. The owner-authorized GitHub Pages static prototype is the narrow exception: it may expose the current local-only experience publicly, but it does not advance draft artwork, payments, inventory acceptance, measurement, fulfillment, legal, or operating gates.
- Describing a Permanent campaign placement as perpetual, forever, guaranteed for the vehicle's entire mechanical life, or binding on a future vehicle owner outside the reviewed written agreement.
- Treating a screen-space coordinate, viewport-relative location, raycast hit, barycentric/free-surface anchor, projector footprint, provisional UV/decal, or estimate as an installer-approved body-panel, artwork, production, or physical placement specification. A conforming 3D concept preview still does not create measured vehicle or wrap data.

## Durable constraints

- Maintain `Prompt.md`, `Plan.md`, `Implement.md`, `Documentation.md`, and `Setup.md` as the source of project truth.
- Keep edits incremental, scoped, and reviewable; do not replace whole existing files to make ordinary changes.
- Document meaningful work, commands, failures, fixes, evidence, and remaining risks.
- Use focused validation before broad validation and do not claim completion without recorded evidence.
- Use current primary documentation and web research for legal, commerce, platform, framework, and deployment decisions.
- Generate and review multiple distinct visual directions before accepting the production design.
- Treat sponsor data, payments, artwork, analytics, vehicle information, and owner location as security/privacy-sensitive surfaces.
- Respect package `minimumReleaseAge`; overrides require an informed, explicit project decision.

## Open product decisions

- Exact vehicle year, trim, exterior/interior color, delivery date, and whether owner-provided photos or a scan will be available.
- Campaign name and domain; “Million Dollar Model X” and “Million Dollar X” are working names only.
- M1 term planning now compares the default 12-month Season 1 estimate with a provisional Permanent campaign placement estimate. Permanent is bounded to this campaign vehicle/owner project and the reviewed written agreement; final launch dates, renewal policy, interruption/replacement obligations, and whether permanent inventory is offered publicly remain undecided.
- Physical-only, digital-only, or bundled inventory.
- Pricing model: discrete named zones, area-based pricing, auctioned hero placements, content packages, or a hybrid.
- Geographic driving/content plan and what exposure can be responsibly promised.
- Sponsor category exclusions and exclusivity rules.
- Whether the campaign supports a charity or community component.
- Owner identity/story visibility and on-camera participation.
- Commerce provider, tax treatment, legal entity, insurance review, wrap/decal installer, and approval workflow.
- Definition of the public counter: contracted, invoiced, paid, net of refunds, or another clearly labeled measure.

## Current source links

- User-supplied reference screenshot: `/var/folders/b5/vgl3mkws5j5f6l4b4wbysk5w0000gp/T/codex-clipboard-a6d42e1b-d5ab-4e63-9793-d2f536f1c254.png`
- Primary live interaction reference: https://milliondollartoilet.com/
- Official Million Dollar Toilet layout/price data: https://milliondollartoilet.com/api/layout
- Original Million Dollar Homepage: https://milliondollarhomepage.com/
- Owner-supplied 3D-model listing: https://sketchfab.com/3d-models/tesla-model-x-part-2-6909a6bd5948474a9832482fbc38c47a
- Owner-supplied closed-door source archive: `/Users/iftatbhuiyan/Downloads/source/Tesla+Model+X v3.zip`
- Owner-supplied Sketchfab-quality reference capture (private, durable copy): `design/references/model-quality/sketchfab-open-door-studio.png`
- FTC advertising guidance: https://www.ftc.gov/business-guidance/resources/advertising-faqs-guide-small-business
- Tesla collision-avoidance/manual warning on obstructed sensors and adhesive products: https://www.tesla.com/ownersmanual/modelx/en_us/GUID-8EA7EF10-7D27-42AC-A31A-96BCE5BC0A85.html
- Owner TikTok: https://www.tiktok.com/@iftat_
- Owner Instagram: https://www.instagram.com/iftatbhuiyan/
- Owner X profile: https://x.com/IftatBhuiyan
- Owner public contact: `iftatbhuiyan100@gmail.com`
