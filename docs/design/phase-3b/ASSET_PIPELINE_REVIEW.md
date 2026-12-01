# Phase 3B-A: source decision · 1 December 2026

Budget used: $0. Decision: no reviewed ready-made GLB passes both the PTE002 appearance and animation requirements. This does not establish that a suitable free character cannot be authored. Do not use price, a preview render, or a rig mentioned on a listing as a substitute for inspecting the distributed binary.

| Route | Art and animation | License, delivery and maintenance decision |
|---|---|---|
| Blender | Author original face, blouse, hair cards, fitted armature and shape keys; bake PBR maps and export GLB actions. Full control; no finished model included. | Free local authoring, no runtime Blender dependency. Keep source blend, reference licenses and per-LOD exports. Blender executable and bpy were not found on the inspected workstation paths. |
| MakeHuman / MPFB | Best zero-license-fee starting point. Customize a fictional adult from base targets; evaluate system `bob01`, `female_casualsuit01`, natural female skins and author or fit the white blouse. Need artist work on likeness differentiation, hair silhouette, eyelids, mouth interior and skin weights. | Core assets CC0; GPL/AGPL tools are distinct from exported art. Check each additional asset **and texture** individually. Local Blender workflow can yield self-hostable GLBs. Retarget and test seated shoulder/hip deformation before merging. |
| MB-Lab | Extensive body and face editing, but generated output and hair/clothing still need retarget, baking and LOD work. | Original repository archived July 21, 2024. Upstream documents AGPL for its data/default generated models. Not a CC0 substitute; defer pending asset-specific terms and maintenance owner. |
| VRM humanoid | Useful skeleton, gaze and expression conventions; realism, hair, tailoring and facial quality depend on the actual avatar. Can convert to ordinary GLB with explicit bone/morph mapping. | Format is not an art license. Check the specific avatar's commercial, modification, personification and redistribution settings. No model or runtime dependency selected. |
| Mixamo | Optional biped body rig / motion source, not a face, eyelid rig, fitted blouse or hairstyle. Bake clips in place and check feet and seat sockets. | Adobe lists no subscription fee with an Adobe ID and royalty-free project use. Do not infer permission to offer standalone downloads. No account used, character uploaded or clip acquired. |
| Human Generator commercial | Potentially stronger skin/hair/garment starting assets. Vendor documents hair-card baking, deform skeleton and facial shape export; newer process described as early access. Still needs web LODs and expression checks. | Vendor lists **USD 128**, lifetime, one user. Commercial output subject to restrictions on sharing/reuse. Our browser receives the GLB; obtain written authorization for that specific delivery **before considering purchase**. Price is not a quote for a finished character. |

### Binary inspection (evaluation only, no redistribution)

* Innerscene **Harper**: publisher identifies a MakeHuman-derived CC0 model. Actual GLB: 15,594,252 bytes, ten images, no glTF skin, no morph targets, no animation array. Meshes include `short01` and `male_elegantsuit01`. Useful textured standing entourage, not the requested interactive model. SHA-256 `e6ba94526270cef36809e26f5b196124ac124c7ac230632bfb8a4fc925f49cda`.
* Vinish **business-woman.glb**: 775,436 bytes, nine images, one 17-joint skin, Idle/Walk/Run and zero morph targets. A body-motion candidate, not a demonstrated speaking/listening face. Exact binary-to-listing licensing not cleared; not copied into the project. SHA-256 `da4e631df177bb31ecd1c5575c0e323eb96dbd07d301b71c374ddab2f825ec31`.

### Primary sources and reproducibility

- Blender exporter: https://docs.blender.org/manual/en/latest/addons/scene_gltf2.html
- MPFB licensing, core vs contributed assets: https://static.makehumancommunity.org/about/license.html and https://static.makehumancommunity.org/mpfb/faq/can_i_sell_models.html
- Actual starting inventory: https://static.makehumancommunity.org/assets/assetpacks/makehuman_system_assets.html and https://static.makehumancommunity.org/assets/assetpacks/hair01.html
- MB-Lab: https://github.com/animate1978/MB-Lab and https://github.com/animate1978/MB-Lab-docs/blob/master/docs/license.rst
- VRM: https://vrm.dev/en/licenses/1.0/ and https://vrm.dev/en/vrm/how_to_make_vrm/
- Adobe: https://helpx.adobe.com/creative-cloud/faq/mixamo-faq.html
- Human Generator: https://humgen3d.com/pricing and https://humgen3d.com/docs/process
- Harper: https://www.innerscene.com/tools/library/3d-parts/harper-3d-person-woman-business-suit-standing-9fde7f08
- Vinish collection: https://vinish.dev/free-3d-models/business-people ; inspected file: https://models.vinish.dev/people/business-woman.glb

For another review, check the file hash first, then inspect the GLB JSON chunk's skins/joints, morph targets, animations, images and materials. License clearance and mesh counts do not establish visual quality: require a neutral-light face close-up and turntable before office integration.