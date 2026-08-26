# Million Dollar Model X — Asset Register

Last technical-status reconciliation: 2026-08-26. License/source evidence remains the 2026-08-13 snapshot and must be refreshed before commercial public release.

This register records source provenance, usage constraints, derivative status, and publication requirements. A listed asset is not automatically approved for production use.

## AR-001 — Owner-supplied Tesla Model X 3D model

### Identity and custody

| Field | Recorded value |
| --- | --- |
| Asset type | Third-party 3D source asset supplied by the owner |
| Listing title | `TESLA MODEL X (Part 2)` |
| Creator | `BIG FAN 3D '92 NICE MODELS` (`@Number1FanGuy98`) |
| Model URL | https://sketchfab.com/3d-models/tesla-model-x-part-2-6909a6bd5948474a9832482fbc38c47a |
| Sketchfab model ID | `6909a6bd5948474a9832482fbc38c47a` |
| Owner-supplied local source | `/Users/iftatbhuiyan/Downloads/tesla-model-x-part-2` |
| Owner-supplied native GLB | `/Users/iftatbhuiyan/Downloads/tesla_model_x_part_2.glb` — `43,295,028` bytes; SHA-256 `2ac21a77a162bfda4cb95aaddba7d6c221c72d4a6be100ad81214a8a0103bfa6` |
| Source preservation | Original owner download must remain untouched; inspect and transform disposable working copies only |
| Production-derivative path | `public/models/model-x.glb` — `6,006,492` bytes; SHA-256 `98e7139600cbb32b114f07cd6ca16072014537da57367ed18d6220ff5072071a` |
| Derivative status | Native-GLB derivative published for the local prototype; exact cleanup, size, hash, and six-view evidence are recorded in `docs/ModelPipeline.md`; public release remains subject to the non-copyright rights gates below |

### Download and archive contents

- `source/TESLA+MODEL+X (2).zip` — `72,322,863` bytes.
  - Archive contains exactly one file: `TESLA+MODEL+X (2).dae` — `72,322,707` bytes (approximately 72.3 MB), COLLADA 1.4.1.
- `textures/Asphalt_New.jpg` — `8,273` bytes, stored beside the source archive rather than inside it.
- A disposable extraction was used for inspection and removed at handoff; it was not the preserved source or an approved derivative.

### Observed technical metadata

- Published listing geometry: approximately **1.2 million triangles** and **562,300 vertices**.
- Authoring tool: **SketchUp 21.0.339**.
- Coordinate orientation: **`Z_UP`**.
- Unit: **inch**, with COLLADA meter conversion `0.0254`.
- Source creation/modified timestamp recorded in the DAE: `2024-06-03T16:41:50Z`.

This size and density are not suitable for direct web delivery. Geometry counts from the listing should be independently measured during conversion and recorded alongside any production derivative.

### License record and attribution gate

- On 2026-08-13, the listing's public Sketchfab Data API record for model `6909a6bd5948474a9832482fbc38c47a` identified the license as **Creative Commons Attribution 4.0 International (CC BY 4.0)** and linked `https://creativecommons.org/licenses/by/4.0/`.
- The owner-supplied native GLB embeds matching `CC-BY-4.0` attribution metadata, the creator profile, and the same Part 2 source URL.
- CC BY 4.0 permits commercial sharing and adaptation subject to the license terms. Required handling includes:
  - give appropriate credit to the creator and other supplied attribution parties;
  - link to the original model;
  - link to the applicable license;
  - identify that the model was modified and retain indications of prior modifications;
  - avoid wording or presentation that implies creator endorsement; and
  - do not add legal or technological restrictions that prevent recipients from exercising rights granted by the license.
- CC BY 4.0 deed and obligation summary: https://creativecommons.org/licenses/by/4.0/
- The durable site attribution is: “Tesla Model X (Part 2) by BIG FAN 3D '92 NICE MODELS (@Number1FanGuy98), modified for Million Dollar Model X; original on Sketchfab; licensed under CC BY 4.0.” It must link the creator/model and license, identify material changes, and avoid implying endorsement.

### Current inspection status

- Early Quick Look and SceneKit attempts on disposable DAE copies failed under macOS file-access controls; the original owner download was not modified.
- The later owner-supplied Sketchfab-native Part 2 GLB imported and rendered successfully in Blender 5.2.0 LTS. It contains 1,175,282 indexed source triangles, 85 materials, one embedded 256 px charcoal/carpet image, and no animation.
- The reviewed native rebase preserves source normals and PBR material organization, removes verified identity/plate/image/line artifacts, removes the redundant windshield, applies coverage-preserving open-model deduplication, passes the 10 MB gate, and has front/rear/side/front-3Q/rear-3Q/cockpit evidence under `docs/evidence/model-x/open/`.

Do not weaken protections on or mutate either original download. Reproduction must continue from disposable, hash-matched copies.

### Requirements for a web derivative

Before this asset can ship, the selected pipeline must:

1. Work from a disposable copy and preserve the original download byte-for-byte.
2. Convert to a browser-supported delivery format selected with the web stack; do not serve the 72.3 MB DAE directly.
3. Reduce geometry, remove unused objects/materials, repair normals and transforms, and establish appropriate levels of detail without losing recognizable vehicle form or placement fidelity.
4. Audit, resize, and compress every retained texture and material; verify whether the separate asphalt texture is needed at all.
5. Define and pass explicit budgets for compressed transfer size, decoded memory, triangle count, load time, and interactive frame rate on the documented minimum device.
6. Compare the derivative visually and geometrically against the source/viewer, including all sponsor-placement surfaces used by the product.
7. Provide responsive loading, a reduced-motion-safe interaction, keyboard/touch operability where applicable, and an accessible static fallback.
8. Preserve attribution and modification records in the UI, repository documentation, and derivative package.
9. Record tool versions, commands, hashes, measurements, license evidence, and validation results in project documentation.

### Safety, accuracy, and trademark caveat

The digital model is a creative visualization, not an engineering drawing, vehicle-safety specification, or approved vinyl-wrap template. Do not derive physical dimensions, sensor/camera clearances, glass/lighting coverage, panel boundaries, legal placement zones, or installation instructions from it without measurements from the owner's actual vehicle and review by a qualified installer. Physical sponsorship work must not obstruct visibility, lights, cameras, sensors, charging access, controls, required identifiers, or safe vehicle operation.

The asset depicts a Tesla vehicle and may contain Tesla names, trade dress, badges, or other third-party rights. A Creative Commons copyright license does not grant trademark, design, publicity, privacy, or endorsement rights. Confirm the intended commercial use and required notices before launch; do not imply that Tesla, Carvana, Sketchfab, or the model creator sponsors or endorses the campaign.

## AR-012 — Owner-supplied closed-door Model X source

| Field | Recorded value |
| --- | --- |
| Local source | `/Users/iftatbhuiyan/Downloads/source/Tesla+Model+X v3.zip` |
| Native GLB | `/Users/iftatbhuiyan/Downloads/tesla_model_x_part_1.glb` — `31,210,984` bytes; SHA-256 `6134208bfc34e2be7dada0b328167de020f30b77d9522900b343e96953744024` |
| Listing | https://sketchfab.com/3d-models/tesla-model-x-part-1-b69c8d8f607e4822b93eaf277bd36588 |
| Archive size | approximately 56 MB |
| Archive SHA-256 | `5f80404e076ecfd955b64c282495e13ffb4586e77d48b2c0c598d827aa81c94c` |
| Archive contents | `Tesla+Model+X v3.dae`, `58,713,829` bytes |
| Source metadata | SketchUp 21.0.339, inch units, Z-up, created 2024-05-27 |
| Custody | Preserve original archive untouched; inspect/transform disposable copies only |
| Intended use | User-controlled closed-door vehicle view; accepted for the local M1 technical/visual prototype, while commercial public-release trademark and other non-copyright rights gates remain open |

This archive was supplied after the open-door derivative was integrated. It must pass the same badge/plate/broken-plane cleanup, license/provenance confirmation, web budget, visual comparison, attribution, and non-affiliation gates as AR-001 before public use.

The Part 1 public Sketchfab Data API and embedded native-GLB attribution both identify the same creator and **CC BY 4.0** license as Part 2. Part 1 is the closed-door source and Part 2 is the open-door source. Both native GLBs are higher-quality pipeline inputs, but neither is suitable for direct web publication: Part 1 is approximately 31.2 MB, Part 2 is approximately 43.3 MB, and Part 2 retains severe coplanar duplication plus unapproved source geometry. Any production derivative must preserve attribution while passing the cleanup, badge/plate, and 10 MB gates.

The reviewed Part 1 native rebase is published at `public/models/model-x-closed.glb`: `6,897,912` bytes, SHA-256 `09a2c47e2f281eb37e19242caa99fa1d861cc66f18fb27231c47d5b8286671f6`, 845,917 re-imported triangles, 59 materials, and zero images. Exact source-key identity cleanup and six-view evidence are recorded in `docs/ModelPipeline.md` and `docs/evidence/model-x/closed/`. Source material `Color_M08` remains a mixed catch-all spanning body, wheel, and fallback geometry; it is intentionally not renamed to a body-only semantic material.

## AR-013 — Owner-supplied Sketchfab-quality reference capture

- Original source path: `/var/folders/b5/vgl3mkws5j5f6l4b4wbysk5w0000gp/T/codex-clipboard-2662479b-f584-4e30-bd78-dd5c5ba8d0b4.png`.
- Durable private reference: `design/references/model-quality/sketchfab-open-door-studio.png` (`2824 × 1646`, SHA-256 `2d87ed47a2478c50edbf5870c44165c03cc36e1dfb582c7685a9c37ce1720321`).
- Purpose: private visual-quality reference for charcoal studio lighting, readable glass/trim/interior, grounded shadow, controlled reflections, and premium paint response.
- Production instruction: use only the broad rendering qualities. Do not publish or reproduce the screenshot, its Sketchfab viewer UI, manufacturer marks, exact camera composition, or embedded third-party trade dress.

## Generated concept design-spec artifacts

The following PNGs are project-generated visual direction studies. They are design-spec references, not owner-supplied photography, final brand assets, production UI, or evidence that any pictured vehicle/placement is physically accurate.

| ID | Local path | Status |
| --- | --- | --- |
| AR-002 | `design/concepts/direction-a-precision-machine.png` | Generated design-spec artifact; reference only |
| AR-003 | `design/concepts/direction-b-internet-artifact.png` | Generated design-spec artifact; reference only |
| AR-004 | `design/concepts/direction-c-road-ledger.png` | Generated design-spec artifact; reference only |
| AR-005 | `design/concepts/direction-d-object-stage.png` | Generated design-spec artifact; reference only |
| AR-006 | `design/concepts/direction-d-sponsor-detail.png` | Generated design-spec artifact; reference only |
| AR-007 | `design/concepts/direction-d-mobile.png` | Generated responsive design-spec artifact; reference only |

## Owner-supplied FSD Visuals references

The following screenshots were supplied on 2026-08-13 to preserve the desired qualities of a future redesign titled **FSD Visuals**. They are private design references only: do not publish them, trace their exact composition, reuse their Tesla wordmark or interface, or treat them as licensed production assets. The future direction and originality/claims boundaries are documented in `design/FSD-Visuals.md`.

| ID | Local path | Dimensions | SHA-256 | Status |
| --- | --- | ---: | --- | --- |
| AR-008 | `design/references/fsd-visuals/highway-lane.png` | `2200 × 1610` | `aba9cf118af763a7f3ee4dccbd29f81f52f6a52481fd003e2acc49e37db8b30b` | Private inspiration reference; not for publication |
| AR-009 | `design/references/fsd-visuals/highway-interchange.png` | `2212 × 1578` | `e55ab13144eaf3a2569dd620c7470d5e6baf3f36d7bd91416b7c471449fd202c` | Private inspiration reference; not for publication |
| AR-010 | `design/references/fsd-visuals/highway-route.png` | `2130 × 1740` | `442fe150a7f823b70bae379d98be4fbbaf12594b69d7c09d7a13906593c7f4b8` | Private inspiration reference; not for publication |
| AR-011 | `design/references/fsd-visuals/summon-parking.png` | `1794 × 1528` | `42d398ea6ff0d71fa70c0f29e5af2dd77942c4a6d82d167c6e33b7872e72adea` | Private inspiration reference; not for publication |

Before reusing any concept image publicly, review it for third-party marks, misleading vehicle details, embedded text, accessibility, and consistency with the final visual direction. Preserve the editable/generative source context when available and replace illustrative vehicle imagery with approved production assets when those assets exist.
