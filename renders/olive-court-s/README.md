# Olive Court S — exterior visualization

Generated from the default 248.39 m² Plan S data using a Sculta solid shell and Blender Cycles. See `tools/render/README.md` for reproducible commands, credits and limitations.

- `exterior.png`: 2400 px exterior still.
- `entrance.png`: eye-level entrance detail.
- `olive-court-s.blend`: editable scene.
- `house.sculta`, `shell.glb`: Sculta script and checked architecture.
- `sculta-preview.png`: diagnostic geometry preview.

Furniture and landscaping reuse the existing viewer assets. Plant silhouettes and neighboring buildings remain simplified; the lighting is an artistic late-afternoon setup.

The current images use the reviewed 14-surface PBR library in `assets/render-materials/README.md`, with 56 original 2K maps and metre-scale mapping. Previous render comparisons remain in `exterior-before-textures.png` and `entrance-before-textures.png`.

## Interior set

`interiors/index.html` is the local gallery of 18 level-camera views covering the main house, front unit and full basement. The PNGs use the same geometry and PBR library. `interiors.blend` contains the packed scene with the named interior cameras and lighting. Camera data lives in `designs/olive-court-s/render-views.json`. The supplementary ceiling lights are illustrative; views do not certify illumination or circulation clearances.
