# Sculta / Cycles exterior render

This is an offline still-render workflow for the current Design S default variant. It reads the same design data and reuses the viewer's detailed furniture, glazing, landscaping, terrain and roads. Shared viewer JavaScript and published HTML are unchanged.

The shell generator creates actual Sculta solids for the walls, opening cutouts and perforated slabs. Sculta strict mode checks manifold geometry. The context exporter excludes those original shell meshes to avoid overlapping walls/slabs. It preserves repeated vegetation transforms and colors. Blender Cycles supplies light transport, physical glass, texture-based materials and edge highlights. Canvas-only artwork and solar textures use render substitutes; the latter are dark photovoltaic finishes.

Run from the repository root, using the installed Sculta and a Blender executable:

```sh
python3 tools/render/fetch-materials.py
mkdir -p renders/olive-court-s
python3 tools/render/sculta-shell.py
sculta eval --strict --scene --json --out renders/olive-court-s/shell.glb --render renders/olive-court-s/sculta-preview.png --view iso --size 1200 renders/olive-court-s/house.sculta > /tmp/house-sculta-result.json
node - <<'JS'
require('./A01/render-tools/node_modules/esbuild').buildSync({entryPoints:['tools/render/export-context.mjs'],bundle:true,platform:'node',format:'cjs',outfile:'/tmp/house-export-context.cjs',nodePaths:[process.cwd()+'/A01/render-tools/node_modules']});
JS
node /tmp/house-export-context.cjs
WIDTH=2400 SAMPLES=256 "$BLENDER" -b -t 6 --python-exit-code 1 --python tools/render/cycles-house.py
```

For an eye-level companion view after the first render, run `"$BLENDER" -b -t 6 --python-exit-code 1 --python tools/render/entry-view.py`. This also packs textures into the editable scene.

Outputs: `renders/olive-court-s/exterior.png`, editable `olive-court-s.blend`, Sculta `house.sculta`, `shell.glb`, diagnostic preview and temporary context JSON. Generated binaries are ignored by Git. The headless canvas shim deliberately supplies no artwork pixels; it exports geometry only, and is never used in the viewer.

The renderer uses the original 2K PBR library in `assets/render-materials`, with metre-scale box projection rather than stretched viewer thumbnails. The material source URLs and checksums are versioned there.

The first image is an architectural visualization, not a photograph. Existing plant geometry and neighbor massing remain stylized; neighboring roof heights are estimates. Its late-afternoon lighting is an artistic setup, not the viewer's dated solar study. This render does not change the plan's area or establish planning/structural compliance.

Environment attribution: map data © OpenStreetMap contributors, via Cadmapper; OSM license: https://www.openstreetmap.org/copyright. Terrain sources listed by the supplied Cadmapper license: USGS National Elevation Dataset and NASA Shuttle Radar Topography Mission, public domain. Full source/license and registration details remain in `designs/olive-court-s/environment.json` and `environment-source.json`. Surface textures retain the existing asset credits in `A01/ASSETS.md`.

Validate the packed material scene with `"$BLENDER" -b --python-exit-code 1 --python tools/render/check-materials.py`. This checks that every selected material is applied, architectural texture coordinates use metres, scalar maps have data color space, and images are packed.

## Interior views

The default interior set includes the main house, front unit and full basement. The eye-level cameras, labels and lens lengths are pure data in `designs/olive-court-s/render-views.json`. Rebuild the shell/context first when changing the plan. Then create the complete scene and render the interiors:

```sh
BUILD_ONLY=1 "$BLENDER" -b -t 6 --python-exit-code 1 --python tools/render/cycles-house.py
WIDTH=1800 SAMPLES=160 "$BLENDER" -b -t 6 --python-exit-code 1 --python tools/render/interiors.py
```

The script checks that each camera is inside its named room. Interior light panels supplement the existing daylight, and the canvas-only picture placeholders use an original abstract print. Offline contact shadows replace the viewer’s alpha shadow cards. It writes `renders/olive-court-s/interiors/*.png` and a packed `interiors.blend` with all cameras. For a subset, set `VIEWS=living,kitchen`; this still creates all camera objects in the saved scene. Geometry, dimensions and live viewer behavior are unchanged.

Interior cameras now use an explicit 36 mm horizontal sensor, 32–40 mm lenses and level aim at 1.45 m. Vertical lens shift frames the furniture without pitching the camera; tight rooms are shown as details rather than stretched overviews. The prior wide-angle images are retained locally under `interiors-wide-angle`. A spot check of the bed, island, dining table and sofa confirmed matching plan footprints (allowing for trim, fittings and table rotation).

### Wide Plan S views

After building `interiors.blend`, run `blender -b --python-exit-code 1 -P tools/render/wide.py` on the Metal render host. Camera positions in `designs/olive-court-s/wide-views.json` use plan x, z and absolute height in metres. The six level perspectives use a 36 mm horizontal sensor and square pixels. The overview uses parallel projection. Each top-down section spans 26.4 m at the same center, with the camera clipping plane 1.34 m above the respective floor. Open voids show the floor below. No geometry is rescaled or removed.

Output goes to `renders/olive-court-s/wide/`. For quick proofs, set `DEST=wide-proof WIDTH=640 SAMPLES=5`. Use `VIEWS=hall,deck` to render a subset.
