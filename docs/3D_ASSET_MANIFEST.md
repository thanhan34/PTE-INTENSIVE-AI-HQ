# Asset manifest

No purchased assets, downloaded meshes, commercial game art, custom web fonts, or external texture files. Sizes below are **standalone shipped asset bytes**, not JavaScript transfer sizes or GPU memory. Original artwork is generated from project source; no third-party art license is required, and no new public license is granted here.

| Asset / source | Rights / provenance | File bytes | Usage |
|---|---|---:|---|
| Seeded stone and wood, `office/materials.ts` | Original procedural | 0 | 512² marble and 256×128 wood canvas textures |
| Shell, desks, lounge, racks, plants, studio set, `office/interiors.ts` | Original procedural composition | 0 | Shared, instanced PBR geometry |
| Signs, posters, display charts, desk nameplates, `office/interiors.ts` | Original local canvas artwork; installed system font, not redistributed | 0 | Static labels and simulated displays |
| Restrained light-strip halo, `office/Scene.tsx` | Original procedural | 0 | Local additive glow, high preset |
| Rounded box primitive and RoomEnvironment | Three.js examples, MIT (installed `three/LICENSE`) | 0 standalone | Beveled furniture and procedural reflection map |
| Future GLB slot | Unused; require source, license, exact file size and approval before adding an asset | 0 | Local self-contained `/office-assets/*.glb` only |

Limitations: architectural study rather than photorealistic scanned materials. Transparent panes approximate glass without refraction; no animated people, skyline assets or baking pipeline. Portrait softboxes are decorative. No file is fetched from a third-party asset service.
## Stage C campus
No new third-party assets. The architectural extension, stair, car, partitions, racks, displays, tables and panel typography are original runtime geometry. Reused local HDR, concrete maps, chair GLB and plant GLTF: see docs/design/phase-2r/stage-b-assets.json for file hashes and STAGE_B.md for attribution. Logo is the unmodified local copy of images/4.png. Temporary employee and CEO rigs remain covered by CHARACTER_ASSET_MANIFEST.md. Alternatives to procedural furnishings are commissioned executive furniture or verified licensed models, subject to a separate approval; nothing purchased.

Stage C+: daylight/lounge-lod.glb is a local CC0 Sheen Chair derivative (same materials and textures; see daylight/CHAIR-LICENSE.md). Reproduce with scripts/chair-lod.mjs. 3,169,708 bytes, 5,187 triangles, SHA-256 4BF3D1C6101ACBE33AE1351EDCE360D00790A6C34B0DB7C444E01CD74ADE9D09. No additional vendor assets.
