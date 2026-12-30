# Render material library

Powered by [Poly Haven](https://polyhaven.com), whose assets are [CC0](https://polyhaven.com/license). Original 2K color, roughness, height and OpenGL normal maps are stored locally. Every file is SHA-256 pinned in `manifest.json`; the original downloads were also checked against the provider checksums.

| Surface | Asset | Physical tile |
|---|---|---|
| plaster | [White Plaster 02](https://polyhaven.com/a/white_plaster_02) | 1.0 × 1.0 m |
| oak-floor | [Oak Wood Planks](https://polyhaven.com/a/oak_wood_planks) | 1.2 × 1.2 m |
| oak-joinery | [Oak Veneer 04](https://polyhaven.com/a/oak_veneer_04) | 1.0 × 1.0 m |
| walnut | [Dark Wood](https://polyhaven.com/a/dark_wood) | 2.0 × 2.0 m |
| deck | [Wooden Planks](https://polyhaven.com/a/wooden_planks) | 2.0 × 2.0 m |
| stone | [White Sandstone Blocks 02](https://polyhaven.com/a/white_sandstone_blocks_02) | 2.0 × 2.0 m |
| paving | [Precast Stone Paving](https://polyhaven.com/a/precast_stone_paving) | 2.24 × 2.24 m |
| roof | [Concrete Floor 01](https://polyhaven.com/a/concrete_floor_01) | 2.0 × 2.0 m |
| asphalt | [Asphalt 02](https://polyhaven.com/a/asphalt_02) | 3.0 × 3.0 m |
| grass | [Grass Ground](https://polyhaven.com/a/grass_ground) | 2.51 × 2.51 m |
| soil | [Brown Mud Leaves 01](https://polyhaven.com/a/brown_mud_leaves_01) | 1.3 × 1.3 m |
| linen | [Rough Linen](https://polyhaven.com/a/rough_linen) | 0.2707 × 0.2713 m |
| leather | [Brown Leather](https://polyhaven.com/a/brown_leather) | 0.4 × 0.4 m |
| marble | [Marble 01](https://polyhaven.com/a/marble_01) | 1.5 × 1.5 m |

`bindings.json` maps existing material names to this library. `tools/render/pbr-materials.py` uses an origin-anchored coordinate system in metres with box projection, avoiding object-size stretching and UV seams on architectural solids. Height maps drive the projected surface normals; the original normal maps are retained for UV-mapped asset workflows. Upholstery is selected by the viewer furniture builder, so similarly colored ceramics, desks and car paint do not inherit cloth or leather. Fabric color is preserved so the new weave does not change the chosen upholstery palette. Floors, solid joinery and exterior decking use separate finishes.

Clean glass, powder-coated metal, chrome, glazed ceramics and photovoltaic cells use physical shaders with restrained microdetail; they do not use mismatched photographic textures. Leaves keep their original geometry and colors.

Restore missing binary textures with `python3 tools/render/fetch-materials.py`, then run the render workflow in `tools/render/README.md`. Raw maps are ignored by Git; the manifest, checksums and bindings are versioned. The live standalone viewer keeps its smaller embedded texture set.

Painted plaster blends a small amount of the scan color under the existing clean paint finish, retaining the physical height and roughness maps. The neutral roof coating similarly uses concrete texture without importing weather stains as its finish color.
