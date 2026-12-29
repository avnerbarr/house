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

All four S variants store their neighbor bounding rectangles and heights in `structure.json → meta.neighbors`. The four current volumes are estimated two-storey envelopes, about 6.5–6.8 m high, not measured existing buildings. Their assumed sizes are shown in the solar panel. Update these data fields when surveyed footprints or roof levels are available.

`meta.solar` stores location, default date/time, the north rotation derived from the existing survey axes, and the bounds of the shadow-casting scene. The renderer fits its sunlight shadow map around those bounds. Solar direction uses the [NOAA fractional-year approximation](https://gml.noaa.gov/grad/solcalc/solareqns.PDF). Location is approximate and survey grid north is used as the north approximation; this is a geometric shading study, not a certified daylight assessment. The initial view uses 21 December at 14:00 so winter shadows are easy to inspect.

Run `node tools/shadows.test.mjs` for the neighbor shadow-volume and courtyard ray-occlusion checks. Existing C/D lighting bakes keep their original July reference sun.
