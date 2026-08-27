# Million Dollar Model X — Setup

## Current state

Last verified: 2026-08-27 in `/Users/iftatbhuiyan/MillionDollarX`.

- The workspace began as an empty directory.
- Git was initialized on branch `main` for M1. The owner-created public remote is `https://github.com/IftatBhuiyan/mymilliondollarx.git`; push and Pages status are recorded in `Documentation.md` after each release attempt.
- The M1 application stack is selected: React, TypeScript, Vite, Three.js through React Three Fiber/Drei, pnpm, Vitest, and Testing Library.
- Exact application packages are installed from the reviewed `pnpm-lock.yaml`; GitHub Pages is the selected static public-preview host. No database, CMS, payment provider, analytics provider, upload service, or external runtime service is connected.
- The active delivery target is a local public-experience prototype with no published inventory, a local-only Placement Studio, and no transmitting form or external service.

The local bootstrap is complete. The owner authorized a GitHub Pages public prototype; custom-domain connection remains owner-controlled. Data, commerce, monitoring, fulfillment, and broader production operations have not started.

### GitHub Pages public-preview setup

- repository: `https://github.com/IftatBhuiyan/mymilliondollarx`;
- source branch: `main`;
- Pages source: GitHub Actions;
- GitHub Pages project URL: `https://iftatbhuiyan.github.io/mymilliondollarx/`; while the custom-domain setting is active, this URL redirects to the custom domain and is not an independent fallback during DNS propagation;
- workflow: `.github/workflows/deploy-pages.yml`;
- deploy artifact: `dist` only;
- deployment base: `actions/configure-pages` `base_path`, passed to Vite as `VITE_BASE_PATH`;
- custom domain: `www.mymilliondollarx.com` is entered in GitHub Pages. The owner saved GitHub's requested four apex `A` records and the `www` CNAME to `iftatbhuiyan.github.io`; public-resolver propagation and GitHub HTTPS provisioning were still in progress at the latest check. Completion requires stable GitHub resolution, Pages verification, HTTPS enforcement, and live shell/asset/model smoke checks. A custom-workflow Pages site does not require a committed `CNAME` file.

Every push to `main` runs the locked dependency install, test/typecheck/lint/format gates, Pages-aware production build, artifact upload, and deployment. `workflow_dispatch` permits a manual rerun. The workflow pins GitHub-owned actions to reviewed commit SHAs and uses the repository's exact Node `22.22.2` and pnpm `11.21.0` declarations.

## Open production setup decisions

- **Content model:** choose production CMS/database/storage boundaries after the source-controlled prototype.
- **Hosting and deployment:** GitHub Pages hosts the static public prototype from the reviewed `main` branch. A revenue-ready production environment, monitoring, and rollback operator remain open.
- **Domain:** the confirmed custom domain is `www.mymilliondollarx.com`, it is entered in GitHub Pages, and the owner has saved the requested Squarespace DNS records. Resolver propagation, canonical apex redirect behavior, HTTPS provisioning, and final live verification remain open until the cutover stabilizes.
- **Sponsorship workflow:** inquiry-only, manual approval, self-serve checkout, or another model.
- **Payments:** provider, supported methods/currencies, tax handling, refunds, chargebacks, and payout ownership.
- **Identity and access:** whether sponsor, editor, or administrator accounts are needed.
- **Analytics and consent:** measurement goals, provider, cookie/consent requirements, retention, and opt-out behavior.
- **Email:** transactional, support, sponsor outreach, and sender-domain needs.
- **Social presence:** target networks, account ownership, publishing process, and moderation.
- **Launch scope:** choose private preview, public waitlist, or revenue-ready release after M2–M4 gates are defined and passed.
- **Public vehicle data:** which vehicle identifiers, location clues, license-plate imagery, and ownership details may be shown.

## Environment prerequisites

Currently observed:

- macOS development environment;
- `zsh` shell;
- workspace path listed above.

Remaining production prerequisites:

1. Keep the owner-created public GitHub remote and protected/reviewed `main` release history recoverable.
2. Preserve the GitHub Pages public-preview boundary; define a revenue-ready production environment separately before commerce.
3. Establish a secrets manager or provider environment-variable workflow before any service connection; commit only placeholder names, never secret values.
4. Define deployment smoke tests, monitoring, release ownership, and rollback before public launch.
5. Revalidate dependencies, external claims, accessibility, performance, and rendered-browser coverage in the chosen production environment.

If native macOS and iOS targets are later added, document their Xcode and simulator/device prerequisites here and run their builds separately and sequentially.

## Manual product inputs needed

### Vehicle facts and campaign story

- Model year, exact Model X variant, configuration, exterior/interior colors, wheel and seating configuration, mileage, and notable options.
- Purchase and delivery timeline, including which dates may be shared publicly.
- The campaign origin story, voice, target audience, and the meaning of “million-dollar Model X.”
- Rules for what counts toward the one-million-dollar goal and how totals will be verified and displayed.
- The approved level of disclosure for price, financing, Carvana details, location, and ownership.

Do not publish a full VIN, title/registration details, financing account data, home address, precise live vehicle location, or unredacted license plate without a specific documented decision and risk review.

### Visual and brand assets

- Original, high-resolution exterior and interior photography after delivery.
- Optional delivery, customization, and behind-the-scenes video.
- Written confirmation that submitted photos, video, logos, fonts, music, and other media may be used commercially.
- Desired project name, logo direction, color/motion preferences, and examples of liked or disliked experiences.
- Vehicle diagrams or measurements needed to map sponsor placements accurately.
- Redacted reference captures of the Carvana listing if those details are needed and permitted for reuse.

Keep editable source assets. Store public derivatives separately from private originals that contain metadata, faces, plates, addresses, documents, or location clues.

### Sponsorship and operating rules

- Placement inventory: vehicle surfaces, digital-only placements, campaign content, and any excluded areas.
- Pricing model, placement duration, exclusivity, approval criteria, prohibited categories, and sponsor logo/content specifications.
- What sponsors receive: placement, link, social post, video inclusion, analytics, proof of installation, or other deliverables.
- Contract, cancellation, refund, replacement, content-removal, and campaign-end policies.
- Legal business/owner name, public support contact, jurisdiction, tax approach, and required terms/privacy/disclosure language.
- Process for reviewing trademarks, regulated products, political content, claims, and conflicts between sponsors.

Legal and tax requirements require qualified professional review before accepting money or promising deliverables.

### Accounts and access

The owner may eventually need to create or approve:

- domain registrar and DNS access;
- hosting and deployment accounts;
- payment processor and payout account;
- business email and support inbox;
- selected social accounts;
- analytics/consent tooling;
- optional CMS, database, asset storage, and monitoring accounts.

Never paste passwords, API keys, recovery codes, bank details, payment card data, identity documents, or session cookies into project Markdown, source control, issue text, screenshots, or chat. Use provider-managed invitations, local environment files excluded from Git, or an approved secrets manager. Record only variable names, ownership roles, and rotation/revocation procedures.

Tesla and Carvana account access is not an assumed project prerequisite. Do not connect either account unless a later, explicitly approved feature requires it and its privacy/security scope is documented.

## Historical bootstrap gate

Before installing dependencies or generating an application:

1. Complete the product intent and non-goals in `Prompt.md`.
2. Choose the initial milestone and stack-selection work package in `Plan.md`.
3. Record acceptance criteria, validation commands, and rollback conditions.
4. Append the setup start and decision evidence to `Documentation.md`.
5. Verify proposed package versions and provenance under the `minimumReleaseAge` policy.
6. Initialize Git intentionally and use the required commit naming convention.

The local bootstrap completed under the recorded gate. No external account or service connection has been performed.

## M1 approved local prototype setup

Approved on 2026-08-13 and current for the local no-inventory prototype only:

- application: React + TypeScript + Vite;
- 3D: Three.js, React Three Fiber, and React Three Drei after exact-version compatibility review;
- validation: TypeScript, ESLint, Vitest, Testing Library, production build, and rendered Browser QA;
- package manager: pnpm using the existing `minimumReleaseAge=10080` minute policy;
- runtime: use an actively supported Node release compatible with the selected Vite version rather than assuming the currently observed Node `v25.8.0` is an approved production baseline;
- external services: none for M1; no database, CMS, storage, analytics, email delivery, or payment provider.

### Pinned local toolchain

- Node: `22.22.2`, using the already-installed runtime at `/Users/iftatbhuiyan/.nvm/versions/node/v22.22.2/bin`;
- pnpm: `11.21.0`, run through Corepack;
- repository package age: `minimumReleaseAge: 10080` minutes with no M1 override;
- version manager hint: `.nvmrc` pins `22.22.2`.

Node `25.8.0` remains the interactive shell default on the development Mac but is not the project runtime. Node 25 is an end-of-life, non-LTS line; project commands must use Node 22.22.2 until this setup document records another supported runtime.

For any future dependency installation or upgrade:

1. Record exact package versions, registry publication dates, and compatibility evidence in `Documentation.md`.
2. Confirm every selected version is at least seven days old; do not override `minimumReleaseAge` for convenience.
3. Initialize Git intentionally so application bootstrap and later diffs are reviewable.
4. Preserve the owner-supplied 3D download and transform only disposable copies.

M1 environment files may document variable names but should require no secrets. Inquiry submission remains local-only and clearly labeled as a prototype confirmation.
