# PTE002 — prototype gate: not integrated

## B1 authoring preflight — 2026-12-01

CEO approved Blender + MPFB; no further art-pipeline purchase approval is needed. Started at `d25ed8b`. Neither Blender nor MakeHuman was on PATH; no existing Blender installation was found in the inspected Programs/profile directories. Staged an isolated portable toolchain in `%TEMP%/pte002-tools`, not in the web application. No global install or machine configuration change.

| Download inspected | SHA-256 | Verification |
|---|---|---|
| Blender 4.5.16 Windows x64 portable ZIP | `e258e90a1ebc14798ad65b3426bc5f11f5e0e013541c61cc7c3ee9bbf4ca0ce6` | Matched `https://download.blender.org/release/Blender4.5/blender-4.5.16.sha256`; extracted executable has a valid Blender Foundation Authenticode signature. Archive contains glTF exporter and Rigify. |
| MPFB 2.0.18, build 20261130 | `3fc670730a55acfcfe5aa7e2f2c2abad949a2d2f279efca5750ca111140aa5a8` | Manifest declares Blender ≥4.2 and GPL-3.0-or-later. Downloaded from `https://files.makehumancommunity.org/plugins/mpfb2-latest.zip`; check the hash, not the moving filename. Game-engine rig data present. |
| MakeHuman system assets CC0 | `b542127a8e25547c7c29c19f2d1d2adb9a664c80396ecd694095dbc8028a0107` | `https://files.makehumancommunity.org/asset_packs/makehuman_system_assets/makehuman_system_assets_cc0.zip`; inspected brown eye material, skinned appearance materials, bob hair, suit and shoe definitions. Individual listings at `https://static.makehumancommunity.org/assets/assetpacks/makehuman_system_assets.html`. Candidate inventory, not a shipped model manifest. |

**Launch failure:** Blender exited `0xC0E90002` even for `--version`. Windows Code Integrity Operational event 3077 explicitly names bundled `python311.dll` as rejected under the enterprise signing policy. This was not an MPFB script error. Neither the presence of the exporter nor the add-on version check establishes functioning Blender Python. No policy bypass or replacement Python was attempted.

**Resume criterion:** on an IT-approved authoring machine, launch the approved Blender build, enable MPFB, and verify a background session can import `bpy`, register MPFB and enumerate `bpy.ops.export_scene.gltf`. Next build the editable facial study from individually cleared components; compare neutral front/three-quarter/profile Blender renders with the re-imported GLB before spending time on motion or LOD. No `.blend`, new GLB, renders, or tests of character deformation exist yet. This is an execution blocker, not a finding about free-pipeline visual quality.

Runtime asset SHA-256: PTE002 `faedbf9965ce4d7d408e843943e7f118e3765e18931576f6d6c17056ab457d5e`; low `97890e96f9955cd815f4d70075848209e027cef4038e22dd239f32bf5d82e3a7`.

## Historical 3B-A decision

Branch `feature/premium-digital-humans`, base and rollback `rollback/pre-phase-3b` = `438544d`. Evaluation only. Neither inspected external binary qualified. No public assets, inspection route, rig code, registry entries, CEO inputs or operating-system integrations changed. Existing PTE002 is still the temporary character, not an accepted prototype.

Recommended next deliverable: an editable Blender/MPFB source using individually cleared assets, plus a neutral-light 360° face/body study of Khánh Linh. Alternatively supply an owned rigged GLB with license documentation covering web delivery, hair, garments, maps and motion. Do not buy Human Generator without both CEO authorization and vendor web-delivery clarification. After art approval, retarget and fit at the existing workstation, build the development-only inspection studio and perform the acceptance recordings. No placeholder images or historical Stage C+ recordings are submitted as Phase 3B evidence.

To review the unchanged campus, switch to `feature/tesla-inspired-headquarters` or inspect `rollback/pre-phase-3b` in a separate worktree. No rollback of a database or deployment is needed.