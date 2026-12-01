# Stage C+ · local acceptance candidate

No new rooms, departments, business endpoints or production connections. Continue to use `/office`; the original office switch remains. `rollback/pre-stage-c-plus` points to `9d9bd06`; `rollback/pre-stage-c` remains `d9877c8`. Inspect either rollback in a separate worktree, for example `git worktree add --detach ../pte-before-plus rollback/pre-stage-c-plus`, without resetting the design branch.

## Review evidence

Under `docs/evidence/stage-c-plus/`: `campus-walk.webm` is a continuous 94.96 s, 1280 × 720 browser recording. From 38–48 s the player arrives upstairs, goes through the suite door, sits at the actual chair socket in third person and stands. Later the same player rides the lift down. `walk.json` logs mode, height, aperture and seated state. `follow-departments-settings.webm` (12.68 s, 1440 × 900) shows the independently selected department, follow during a demonstration, graphics changes and persistence across reload. `controls.json` records assertions. Numbered JPEGs are 1920 × 1080 captures of the rendered WebGL canvas, not offline renders. Compare the same basename in `before/` (detached Stage C build) and the parent folder. `department.jpg` and `graphics.jpg` include the browser UI.

## What changed in the eleven existing areas

| Area | Review focus |
|---|---|
| Reception | Softer metal specular response, adjusted direct light; original reception logo and licensed plant retained. |
| Open workspace | Instanced licensed chairs, retained multi-monitor benches and contact detail. |
| Marketing | Keyboards, mice, seat sockets and under-desk contacts added to both stations. |
| Engineering | Screen, keyboard and chair aligned on the workstation axis. Employee approach tested in the walkthrough. |
| Lounge | Coffee appliances and counter face detail; no new purchased furniture. |
| Data center | Contact darkening beneath rack rows. No fabricated server activity. |
| Founder | Glazing and two sliding leaves on the east approach; collision uses current clear width, not the requested door state. Desk seat at (−7.8, 4.5, −21.55); stand exits beside the desk. Additional executive lounge cushions. |
| COO / assistant | Shared art and navigation seat sockets; department highlighting and repeatable dry-run meeting routes. |
| Boardroom | Linear table lights; chairs and reserved destinations use the same board-seat array. Repeat the meeting control to return staff to their workstations. |
| Academic | Revised researcher desk contact and keyboard placement; retained the research shelf and display. |
| Command | Additional display framing; verified-status panel unchanged. No new operational feed. |

Management follows the selected actor's position while retaining orbit offset. Department selection is independent: orange rings mark that department's assigned desks, not live work or performance. Employee interactions require matching elevation and a 1.85 m approach. Demo clips remain local and explicitly labeled. No autonomous CEO commands. Cached static lighting is not a dynamic character shadow solution. Seat alignment uses calibrated root sockets, not hand/foot IK. The camera boom still uses sampled footprints, not full 3D swept-volume collision. Staff use the stairs, not the elevator. Distant animation updates are throttled; no new motion capture or idle work simulation.

## Controls and limits

Open **Đồ họa**, choose a preset, then override individual fields. Values are validated and saved locally. Resolution = DPR; texture control = anisotropic filtering (not texture-resolution streaming); shadow = map resolution; reflection = HDR contribution (not ray tracing); AO = baked-style contact decals (not screen-space AO); post = filmic tone mapping (not a compositor); AA = native WebGL MSAA on next page load; character detail = existing GLB tier; draw distance = camera far plane; animation = mixer update budget. GPU limits are respected and existing WebGL/2D fallback retained. Draw distance/character detail are not an automatic streaming system. No new skin shaders, live visemes or universal skeleton retargeter are claimed. Phase 3B requirements are documented separately.

## Verification

ESLint, four workspace type checks, 29 unit/regression tests, six Firestore emulator tests and two production build tasks passed. The browser verified twelve page responses (200), unauthorized CEO and operations POSTs (403), mock integration status and no page exceptions. Verification is local, not a production security audit or aesthetic sign-off. Physical GPU repeated measurements, ablations, counterexamples and raw-data locations are in PERFORMANCE_COMPARISON.md. Stop here for CEO review.