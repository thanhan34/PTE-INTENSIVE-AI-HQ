# Character system

Registry IDs, not model filenames or display names, own workstation and demo state. CEO is a separate local avatar, not a seventh employee or an authenticated principal. All figures are temporary original rigged studies; no reference likeness is implied.

The generator creates binary glTF skin, inverse bind matrices, named bones, vertex colours and two mesh resolutions per character. Each GLB is a single skinned draw primitive. The same eleven-bone hierarchy drives all seven figures. These are rigidly weighted parts on a skeleton, not anatomical multi-weight deformation. Hair, clothes, glasses and facial surfaces are authored in the generator. They are not interchangeable runtime wardrobe meshes.

The office chunk loads on demand. Drei caches GLBs by local URL; SkeletonUtils clones independent bones for each runtime figure. Overview uses low LOD. In high quality, selecting an avatar loads its inspection LOD; economy keeps low LOD. Cached geometry/materials are shared. Actor and profile identity survive LOD changes. Models have no image textures, facial morph targets, speech or audio. `setFacialChannel` is a named-morph adapter for future assets, not lip sync.

Replacement contract: supply approved self-contained local GLBs at the same ID URLs, Y up, metres, root at floor height, facing +Z. Match bind pose, eleven bone names and dimensions, or retarget before import. Test the original seated and walking poses, both LODs, collision radius, actor picking and asset rights. Never replace an employee ID to change a model.