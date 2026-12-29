# House designs

Designs are pure JSON. Shared JavaScript builds and operates the viewers. Each root HTML file is a generated, self-contained viewer; do not edit it directly.

```text
designs/
  index.json                    Design catalogue and existing output filenames
  olive-court-s/
    design.json                 Identity, viewer capabilities, supported variants
    default/
      structure.json            Complete architecture, site and material data
      furniture.json            Complete furniture dimensions and placement
    suite/                      Independent complete layout
    mamad/                      Independent complete layout
    suite-mamad/                Independent complete layout
  …                             Olive Court A–S and 30 HaNeviim
assets/
  textures/                     Shared WebP finishes
  furnishings.json              Shared packed furnishing geometry and textures
  lighting/                     Generated lighting data for C and D
A01/
  src/                          Shared rendering, builders, controls, UI and tools
  index.html                    Shared house-viewer template / development entry
  templates/walkthrough.html    Shared walkthrough template
  styles.css                    Shared house-viewer styles
  render-tools/                 Existing dependencies and lighting-bake tools
tools/
  build.cjs                     Builds any or all designs
  check.py                      Validates design data
  data.test.mjs                 Checks generated data, variants and shared code
Olive-Court-S.html               Generated standalone output; existing URLs retained
```

## Edit, validate, build

Edit a design's JSON, then run from the repository root:

```sh
python3 tools/check.py --design S
node tools/build.cjs --design S
node tools/data.test.mjs
```

Use `--suite`, `--mamad`, or both with the validator for the corresponding variant. Variants are complete independent layouts: editing `default` does not silently change `suite` or `mamad`. Update each intended variant explicitly. `design.json` declares which variants exist.

Build every viewer with `node tools/build.cjs --all`. Use `--design HaNeviim` for the separate six-bedroom house. The existing `A01/build-court.cjs`, `A01/check.py`, and `A01/neviim/build.cjs` commands remain compatibility entry points.

To add a design, copy a design directory, change its JSON and catalogue entry, then build it. No design-specific JavaScript is needed for supported components. New component or viewer capabilities belong in shared JavaScript.

## Data formats

Olive Court `structure.json` contains `meta`, `rooms`, `walls`, `openings`, and `materials`. Coordinates are metres: X across the plan, Y up, Z along the plan. Room outlines use `[x,z]`; furniture uses bottom-centre `[x,y,z]`, dimensions `[width,height,depth]` and `rotationY` in radians. Existing IDs and saved layout identifiers are preserved.

HaNeviim retains its existing walkthrough presentation through the same shared JavaScript bundle. Its structure uses named `groups` and architectural `parts`: primitive geometry dimensions, material names, positions and optional rotations/scales. Furniture is grouped by parent scene group. `meta` contains walking collisions, stair dimensions, viewpoints, labels, deterministic planting and the existing site drawings. Its depth convention is retained: positive plan depth maps to negative world Z. It does not inherit or execute another design's layout.

Textures, packed geometry and lighting are data assets. The standalone build embeds the selected design and all its variants, required assets, shared JavaScript and styles. It does not need a server or network connection. Switching to another design still requires that design's HTML beside it.

## Checks and rollback

```sh
node A01/layout.test.mjs
node A01/navigation.test.mjs
node A01/solar.test.mjs
node A01/furnishings.test.mjs
node A01/irradiance.test.mjs
node tools/data.test.mjs
```

`data.test.mjs` verifies that every generated viewer embeds its current JSON and the identical shared JavaScript bundle. The geometry validator checks a selected layout. Browser checks cover rendering and interaction; model checks do not establish construction or permit compliance.

Migration checkpoints:

- `8386687`: original viewers, including the previously untracked HaNeviim files.
- `1379e10`: verified Design S migration.
- `ada1d46`: all Olive Court layouts migrated and transformation chain removed.
- `17176ff`: HaNeviim migrated and verified.

Use `git show <commit>:<path>` to inspect an earlier file. Use `git revert <commit>` to undo a checkpoint while retaining history; revert dependent later commits first. The old layout transformation scripts are available in Git, not active sources.

Design history and existing modelling assumptions remain in [A01/README.md](A01/README.md). Assets and attribution are documented in [A01/ASSETS.md](A01/ASSETS.md).

## Design S neighboring houses and shadows

Open `Olive-Court-S.html?view=shadows`, or open the compass and choose **Site shadow view**. This assembles the full house and neighboring volumes, rather than casting shadows from a floor cutaway. Choose a date and local time; Israel standard/daylight offset is determined for that date. Toggle **Neighbor houses** to compare their shading contribution.

All four S variants store municipal neighbor footprints, recorded floor counts and derived heights in `structure.json → meta.neighbors`. Twenty building polygons come from the [Ramat HaSharon municipal building layer](https://gis.ramat-hasharon.muni.il/arcgis/rest/services/RH_Tichnun/MapServer/222). Their actual polygon outlines replace the original guessed boxes. Heights remain estimates: recorded floor count × 3.1 m, plus 0.6 m for the roof. The source does not provide usable roof elevations. The existing 28/30 building is clipped at the inferred shared boundary so its No. 30 portion does not overlap the designed replacement.

`designs/olive-court-s/environment-source.json` preserves the source features, source URLs and registration details. A rigid fit of five archived survey points to matching municipal parcel vertices gives 0.15–0.33 m tie-point residuals, without rescaling the model. These residuals describe the registration fit, not certified survey accuracy. The source's dataset date has not been confirmed. Addresses come from the municipality's public address layer. Textures, trees, terrain and street decoration remain illustrative.

`meta.solar` stores location, default date/time, the north rotation derived from the existing survey axes, and separate view and shadow-casting bounds. The wider shadow bounds include taller buildings outside the initial camera view. The renderer fits its sunlight shadow map around those bounds. Solar direction uses the [NOAA fractional-year approximation](https://gml.noaa.gov/grad/solcalc/solareqns.PDF). The location comes from the municipal address point and grid north is used as the north approximation; this is a geometric shading study, not a certified daylight assessment. The initial view uses 21 December at 14:00 so winter shadows are easy to inspect.

Run `node tools/shadows.test.mjs` for the neighbor shadow-volume and courtyard ray-occlusion checks. Existing C/D lighting bakes keep their original July reference sun.

## Aligned Cadmapper terrain and roads

Design S loads `environment.json` once for all its variants. The standalone HTML embeds it, including the supplied attribution/license. The import uses ten municipal building matches across roughly 169 m; its rigid registration has 1.86 m RMS residual. The geometry agrees with metre scale (implied scale 1.002), so no scaling is applied. Imported road widths are the Cadmapper export widths, not surveyed carriageways.

The DXF's 30 m terrain grid and road/path meshes provide background relief. A height datum at the vehicle entrance ties the context to the existing house ground level. The designed plot remains flat and terrain/roads are cut out around it and its entrance apron. Cut/fill skirts close the boundary visually. Neighbor foundations follow the imported grade; their heights still come from recorded floor counts. The terrain receives shadows but is not used as a high-resolution terrain-shadow caster.

Reproduce the import with the original DXF and its sibling `LICENSE.txt`:

```sh
python3 tools/import-cadmapper.py /path/to/cadmapper.dxf --design olive-court-s
python3 tools/environment.test.py
node tools/build.cjs --all
```

The importer validates the building match count, spatial spread, footprint overlap, scale and residual before replacing design data. It preserves the input hash and match records. Geometry tests check registration, clipping, mesh indices and exclusion of the house pad. This is neighborhood context; the acquisition date is unknown and the terrain is too coarse for foundation or drainage design.

## Design S expanded floor plates

All four S variants now target less than 250 m² above-ground indoor area, including the front unit and stairs but excluding the basement, courtyard and terraces. The default is 248.39 m² (142.11 ground, 106.28 upper); the suite option is 248.47 m². The kitchen/dining side widths are 8.283 / 8.569 m, about 0.5 m beyond the modeled 3 m setback line; the modeled minimum side gap is 2.50 m. This requested encroachment is conceptual and is not a claim of planning compliance.

The entrance is recessed to 5.49 m on both floors. The upper front terrace is restored and the living room remains double height. Upstairs retains three bedrooms and a shared shower room. The oversized primary bathroom is repurposed as an 11.33 m² study / future fourth bedroom, with landing access, a normal-height external window and an adjacent 4.25 m² wardrobe. The primary room remains about 21 m². Furniture and openings are adjusted for the smaller entrance, and solar panels fit the reduced upper roof. A future bedroom partition is unnecessary: the study is already a separate room; fitting it out as a bedroom will need furniture and any applicable planning checks.

Rollback checkpoint before this rebalance: `bbbc338`. The changes are design data and its checks; shared viewer JavaScript stays unchanged.
