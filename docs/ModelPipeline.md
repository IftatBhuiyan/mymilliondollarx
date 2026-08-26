# Model X web-derivative pipeline

Last verified: 2026-08-13

This record covers the two web GLBs rebased from the owner-supplied Sketchfab-native GLBs. Cleanup and conversion ran on disposable, hash-matched copies; neither original download was edited. The files meet the M1 prototype's 10 MB per-model transfer gate. The Part 1 and Part 2 listings' CC BY 4.0 records and required attribution are preserved in `docs/AssetRegister.md`; non-copyright rights and launch gates still apply.

## Published derivatives

| View | Repository path | Bytes | gzip -9 | SHA-256 | Triangles | Draws | Instances | Materials |
| --- | --- | ---: | ---: | --- | ---: | ---: | ---: | ---: |
| Doors open | `public/models/model-x.glb` | 6,006,492 | 3,750,079 | `98e7139600cbb32b114f07cd6ca16072014537da57367ed18d6220ff5072071a` | 862,334 | 69 | 69 | 69 |
| Doors closed | `public/models/model-x-closed.glb` | 6,897,912 | 4,586,676 | `09a2c47e2f281eb37e19242caa99fa1d861cc66f18fb27231c47d5b8286671f6` | 845,917 | 59 | 59 | 59 |

Triangle counts in the table are final Blender re-import counts; gltfpack reports 862,366 open and 845,925 closed before its small degenerate/topology re-import delta.

The open derivative retains the source's single embedded 256 px charcoal/carpet image; the closed derivative has no images. Neither contains animations. Both use meshopt compression, so the runtime loader must provide `MeshoptDecoder`. No geometric simplification or decimation was applied; retaining source-native normals and PBR organization fixed the prior derivative's scratchy gray/white doors, cowl, and roof while staying under the transfer budget.

## Source custody and measured geometry

| View | Preserved archive | Archive SHA-256 | DAE bytes | Source rendered triangles | Source bounds |
| --- | --- | --- | ---: | ---: | --- |
| Doors open | `/Users/iftatbhuiyan/Downloads/tesla-model-x-part-2/source/TESLA+MODEL+X (2).zip` | `460bbfa11d3698b237ce9e2f563e5ec355542958eadb054c78fc697029a6a7c8` | 72,322,707 | 1,175,906 | 3.419 × 5.037 × 2.216 m |
| Doors closed | `/Users/iftatbhuiyan/Downloads/source/Tesla+Model+X v3.zip` | `5f80404e076ecfd955b64c282495e13ffb4586e77d48b2c0c598d827aa81c94c` | 58,713,829 | 846,584 | 2.271 × 5.037 × 1.672 m |

The production inputs are `/Users/iftatbhuiyan/Downloads/tesla_model_x_part_2.glb` for open doors (`43,295,028` bytes, SHA-256 `2ac21a77a162bfda4cb95aaddba7d6c221c72d4a6be100ad81214a8a0103bfa6`) and `/Users/iftatbhuiyan/Downloads/tesla_model_x_part_1.glb` for closed doors (`31,210,984` bytes, SHA-256 `6134208bfc34e2be7dada0b328167de020f30b77d9522900b343e96953744024`). Both embed creator, source URL, and CC BY 4.0 metadata. The DAE/USDC hierarchy was used only as a verified semantic map for identity-removal triangle keys.

The closed model's normal vehicle width and height, named closed-door nodes, and front/rear/side renders establish that all four doors are closed. The open model's larger width and height come from its raised falcon-wing doors.

## Identity and artifact cleanup

Cleanup was derived from verified instances in disposable DAE/USDC copies, then applied as exact world-space triangle-key matches to disposable native-GLB copies. Shared source definitions and owner originals were never edited.

- Open exterior badges: front `ID221`, `ID229`, `ID285`; rear `ID5134`, `ID5164`, `ID5170`, `ID5176`.
- Open custom plates: nodes `ID12602`, `ID12710`.
- Open broken image planes: nodes `ID12711`, `ID12725`.
- Open steering emblem: `ID11450`, `ID11504`.
- Closed exterior badges: front `ID1282`, `ID1318`, `ID1324`, `ID1336`, `ID1390`; rear `ID408`, `ID438`.
- Closed steering emblem: `ID7154`, `ID7208`.
- Closed source contains no image library, textures, plate-named nodes, or broken image-plane nodes.

The raised steering symbols were separable, but each hub retained a shallow integral recess. A neutral, material-matched 960-triangle cover named `NeutralSteeringHubInsert` covers that recess without cutting the structural wheel mesh. The open SceneKit intermediate also exposed eight orphan wheel-prototype roots (`instance_20*`, `instance_21*`), totaling 150,768 detached triangles; those duplicate prototypes were removed while the installed wheels and brakes were preserved. The closed intermediate had one model root and no corresponding orphan artifact.

The open native source also contained exact coincident front/back surfaces. After identity/object cleanup, `Matte__FF000000` had 315,018 triangles. A source-native, coverage-preserving repair canonicalized every world-space triangle by sorting its three quantized vertex coordinates at a 0.15 mm matching tolerance. It removed 299,464 black occurrences whose keys remain represented by non-black semantic geometry and 4,437 additional internal black repeats, retaining 11,117 unique black keys. Hard assertions prove every cross-material dropped key remains represented, retained black keys are unique, and no retained black key overlaps non-black geometry. `Translucent_Glass_Gray_2` was removed separately as the proven 645-triangle subset of `lob_steklo__spec`. Final re-import contains 12,077 black-material triangles including the 960-triangle neutral steering insert; bounds and silhouette are unchanged.

The symmetric triangular fender inserts are retained. They are OEM side-camera/trim geometry with no wordmark or emblem, not an affiliation mark.

## Paint material contract

Material names are preserved through the native-GLB pipeline. The closed native source consolidates `Color_M08` into six broad catch-all objects of 56,578, 65,418, 66,036, 64,247, 63,522, and 7,773 source triangles. Each spans much of the full car, including wheel/interior fallback geometry, so it is not safe to globally rename or recolor as a semantic body-only material.

- `Color_M00`: the closed hood material.
- `Color_M08`: mixed catch-all geometry; keep dark/fallback until a face-level semantic split is validated.
- `Matte__FFFFFFFF`: retained authored white/interior detail; do not broaden paint matching by underscore normalization.

The native closed export therefore intentionally preserves exact material names rather than emitting a guessed `mdx_closed_body_paint` alias. Runtime paint should use exact proven selectors and keep `Color_M08` dark/fallback until face-level isolation is available. Other similarly named matte materials belong to window surrounds, wheel arches, rockers, wipers, and trim.

The browser-proven exterior paint materials in the cleaned open-door GLB are `BODY1` and the small rear patch `Color_A05`. After duplicate-face removal, retained `Matte__FF000000` is structure/underbody plus the neutral hub insert and must use a dark neutral finish rather than body paint. `BODY_2` remains trim, and the smaller `Color_M08` material belongs mainly to lighting/trim. Neither `BODY_2`, `Color_M08`, nor cleaned `Matte__FF000000` should be used as a general paint selector for the open model.

Both derivatives retain the exact cream-interior selector names `d_fabric__spec`, `alcantara__spec`, `b_fabric__spec`, and `g_seat__spec`; the closed derivative additionally retains `alck6__spec`. The open derivative retains translucent lens materials `Translucent_Glass_Gray_1`, `_3`, `_4`, and `_5`; only the redundant `_2` subset is removed.

The source PBR colors are neutral and can look gray or brown under different lights. For consistent browser presentation, use sRGB output, ACES filmic tone mapping, a neutral environment or hemisphere fill, broad key/fill lighting, and a selective paint override rather than recoloring every material.

## Verified tools and provenance

- Blender 5.2.0 LTS, build `fbe6228777e7` dated 2026-07-14. Official release directory: `https://download.blender.org/release/Blender5.2/`; archive filename `blender-5.2.0-macos-arm64.dmg`; verified SHA-256 `ed4d8390166dec5ea0a2813a03db6221f206ce016442be7f59f41d760972568a`; notarized Developer ID `Stichting Blender Foundation (68UA947AUU)`.
- meshoptimizer `gltfpack` 1.1, official GitHub release dated 2026-04-02; archive filename `gltfpack-macos-v1.1.zip`; verified official release-asset digest `8a22ddd0351f39c4ca374bfbe83f3f930cdd25dc25b0ae4cccc80d966bde74cc`.
- Xcode beta `scntool` supplied the DAE-to-USDC semantic reference used to identify exact badge and steering triangles; production geometry and PBR data come from the native GLBs.
- No npm package was installed or overridden for conversion. Both externally downloaded tools were older than the seven-day package safety floor and lived only in the disposable work area.

## Reproduction outline

1. Copy the owner-supplied native GLB into a disposable directory and verify its SHA-256 against the preserved source.
2. Import the matching original USDC hierarchy only to extract normalized world-space triangle keys for the verified identity nodes above. Match every target key in the native GLB and assert full one-for-one coverage before deletion.
3. For open, remove the unique-material custom plate assemblies, broken image plane, line primitives, and proven redundant windshield. For closed, remove the line primitive. Apply the exact identity-key deletions to the shared native materials and add the material-matched 960-triangle neutral steering insert.
4. Apply the source's `0.0254` inch-to-meter scale at scene roots, center X/Y, ground Z, update the view layer, and export a raw GLB while retaining authored normals and PBR materials.
5. For open, apply the coverage-preserving native dedupe described above; preserve every black key not represented elsewhere exactly once.
6. Compress and merge material primitives without decimation:

   ```sh
   gltfpack -i raw.glb -o final.glb -cc -mi -vpf -vnf -km -r report.json
   ```

7. Re-import the final GLB in Blender, record bounds/triangles/materials, and render front, rear, side, front/rear three-quarter, and cockpit views. Hash-match the reviewed derivative after copying it to `public/models`.

## Validation evidence

The durable evidence pack is under `docs/evidence/model-x/`:

- `open/` and `closed/` source-versus-final front/rear renders.
- Final front, rear, side, three-quarter, and cockpit renders for both views.
- Blender re-import metrics and gltfpack reports for both files.
- Native cleanup reports with source hashes, identity-key counts, object removals, and open coverage assertions.
- Final material/triangle reports, gltfpack reports, and six-view render sets for both files.

The final Blender re-import bounds were 3.418457 × 5.036621 × 2.215820 m open and 2.271240 × 5.036621 × 1.671753 m closed. Six-view visual checks show the targeted marks absent while silhouette, source-native panel normals, lights, glass, interior, installed wheels, and open/closed door state remain intact. A first neutral-insert export exposed a cached-transform oval in the closed render; it was rejected before publication, fixed with an explicit view-layer update, and both corrected derivatives were re-rendered before their final hashes were published.

## Remaining release gates

- Attribution, source links, license links, modification notice, and non-endorsement copy are implemented in the local Credits route. Reverify the exact license evidence and published copy before commercial public release.
- The model is a creative visualization, not a wrap template. Confirm every real placement against the physical vehicle and professional installer constraints.
- Browser/mobile performance, lighting, the open/closed control, and accessible fallback are application-level gates recorded separately in `Documentation.md`.
