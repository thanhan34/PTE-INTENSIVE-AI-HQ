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
## Recovery: installed Windows MSI — actual evidence and IT handoff

Found Blender 5.3.0 registered to Blender Foundation in Program Files. No Store Blender package reported for the current user. Downloaded MSI already present, Authenticode Valid; SHA-256 `3ff4ec8a488be1148aa2bdb2cb229be21b8050e75931da617934cac254dd726c` matched the official `https://download.blender.org/release/Blender5.3/blender-5.3.0.sha256`. Installed `blender.exe` signature Valid, Blender Foundation. No additional installer was downloaded or run.

One version probe: `C:\Program Files\Blender Foundation\Blender 5.3\blender.exe --version` exited `0xC0E90002`, no version text. Code Integrity Operational 3077 identifies installed `python313.dll`, `opencolorio_2_5.dll` and `swscale-9.dll`. Registry `VerifiedAndReputablePolicyState=1`; policy GUID `{0283ac0f-fff1-49ae-ada1-8a933130cad6}` is Microsoft's inbox **VerifiedAndReputableDesktop (Smart App Control On)**. Example event record IDs 615644, 615649, 615654. This identifies the policy behind these denials, not the organization's management/enrollment status. Local Authenticode reported NotSigned for the Python and OpenColorIO DLLs. No security setting changed. Microsoft reference: https://learn.microsoft.com/en-us/windows/security/application-security/application-control/windows-defender-application-control/operations/inbox-wdac-policies

IT: use Event Viewer > Applications and Services Logs > Microsoft > Windows > CodeIntegrity > Operational; filter 3077 for the installed Blender path and correlate the Policy ID. First nominate an existing approved Windows or Linux graphics workstation with an authorized Blender/MPFB workflow; an already approved remote graphics desktop is equivalent if project transfer is permitted. Do not provision paid cloud hardware. If local installation is preferred, confirm the official Blender Microsoft Store package is permitted in your software catalog, verify publisher/package version, then obtain approval before installing; Store availability is not evidence this machine permits execution. Reinstalling the same MSI or downloading more ZIP versions is not recommended. MPFB declares Blender >=4.2; 4.5 LTS is a candidate on an approved host, not proven working on this host. See https://docs.blender.org/manual/en/dev/getting_started/installing/windows.html and https://static.makehumancommunity.org/mpfb/docs/getting_started.html.

Acceptance sequence on that host: record `blender --version`; then `blender -b --python-exit-code 1 --python-expr "import bpy,sys; print(bpy.app.version_string,sys.version); print(bpy.ops.export_scene.gltf.get_rna_type().identifier)"`. Enable the approved MPFB extension and verify registered operators and asset paths; generate one basic MPFB mesh, export GLB and re-import into an empty scene, verify nonempty geometry/materials and render a neutral test frame. Archive output and image before authoring PTE002. Only the first version test was attempted on this installation; all subsequent tests remain gated, not passed. No approved alternate host was supplied. Existing employee models unchanged.

## Microsoft Store recovery — working environment; visual approval pending

The current user already had `BlenderFoundation.Blender_5.3.0.0_x64__ppwjx1n5r4v9t` registered. AppX reports Store signature and OK status; manifest publisher display name: Blender Foundation. No new installation or policy change. Start-menu AUMID `BlenderFoundation.Blender_ppwjx1n5r4v9t!BLENDER` launched the GUI (AppModel-Runtime event 201, record 12447). Direct shell execution beneath WindowsApps was denied; use the manifest-declared `blender-launcher.exe` execution alias instead. SAC state read 1 before and after. The MSI is not the tested host.

From the repository root, with the staged core pack extracted in `%TEMP%\pte002-tools\core` and MPFB 2.0.18 in `profile\extensions\user_default\mpfb` under the same staging directory:

```powershell
$env:BLENDER_USER_RESOURCES = "$env:TEMP\pte002-tools\profile"
$launcher = "$env:LOCALAPPDATA\Microsoft\WindowsApps\blender-launcher.exe"
$script = (Resolve-Path tools/character-pipeline/store_review.py).Path
& $launcher -b --factory-startup --python-exit-code 1 --python $script
# Wait for a fresh environment.json ending in studio render complete before authoring.
& $launcher -b --factory-startup --python-exit-code 1 --python $script -- --portrait
```

Evidence: `docs/evidence/phase-3b/khanh-linh/` contains captured version output, two execution reports, and neutral Cycles frames. `assets/characters/pte002/` holds the packed editable source and standalone GLB. `source-front.png` is the evaluated pre-export mesh; `front.png` is the re-import. Their materials, face and silhouette visually agree. The bob is jaw-length and obscures one eye; it is not yet the shoulder-length, clear-profile style in the character bible. Do not treat this prototype as approved. No integration, animation, LOD, or deployment.

## Revision 02 — hairstyle comparison (CEO decision pending)

Rollback point: `checkpoint/pte002-visual-r01` (`076be7d`). This preserves the original packed source, bob GLB and review frames. The three new sources and GLBs live under `assets/characters/pte002/revision-02`. Open `docs/evidence/phase-3b/khanh-linh/revision-02/comparison.png`: columns A/B/C; rows front, three-quarter, profile, full-body front, full-body three-quarter and back. Individual full-resolution frames and verification JSON are in each lettered directory. The frames are Cycles renders of the GLBs after empty-scene import, with fixed cameras, studio lights, expression and clothing.

A: centered, straighter shoulder-length cut. B: offset part, layered tips and soft frame; the distinction from A is subtle. C: more pronounced waves at the sides. Each exposes both eyes in front. Brow/lid positions, neutral lips, skin response, blouse and charcoal skirt were preserved without new makeup or material changes. Geometry hashes cover every evaluated non-hair mesh against the checkpoint. No obvious eye penetration or collar breakthrough in the static front and profile studies. Hair reads as broad glossy ribbons at close range; C also shows a small warm-colored gap in the back view. No animated fit or browser performance assessment is implied. These are visual candidates, not production sign-off.

All three imported with 7 meshes, 43,506 triangles (+7,958 versus 35,548), 9 embedded images, 8 materials and 13,332,652 bytes each (original 14,633,724 bytes). Mesh validation, material slot checks and texture decoding passed. Hair alone received shape edits, smooth subdivision, black tint with retained source alpha, and roughness/specular changes. No change to runtime assets.

Rebuild with the registered Store launcher and the same isolated MPFB profile as above. Run `-b --factory-startup --python <absolute-path-to-hair_review.py> -- A`, then B and C. After all reports complete, run `tools/character-pipeline/hair_board.ps1` to assemble the board from the 18 saved frames.

Revision 03: CEO selected B as direction only. See docs/evidence/phase-3b/khanh-linh/revision-03/README.md for the isolated Blender/browser review, comparison and turntable. Final character approval pending.
