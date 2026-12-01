# Browser measurements · local production build

## Phase 3 · populated headquarters

On the same Chrome version, software renderer and 1152×530 high-quality canvas as Phase 2, the overview rose from **156 to 163 draw calls** and **62,810 to 81,786 triangles**: seven additional draws and 18,976 additional triangles for seven low-LOD rigs. The focused meeting rose from 19 to 25 draws and from 13,814 to 30,204 triangles. No additional overview frames were recorded over a settled 1.8 s sample (Phase 2: one frame after reset).

Navigation to the populated-view acceptance condition took **6,278 ms** in one run. This waits for all seven low-LOD resource entries and a populated render; Phase 2's **1,669 ms** was time to first observed frame. These are **not** equivalent loading milestones. The complete six-person meeting demonstration recorded **189 frames over 41.278 s**, about 4.6 rendered frames per wall-clock second in this software-rendered run, including routing and transitions. This is not a GPU frame-time measurement or proof of smooth motion on a target desktop.

The seven initial character files total **749,628 bytes** before transfer compression. Each inspection model is 457,120–499,984 bytes, loaded only when needed. Estimated added **image-texture memory: 0 bytes**: the GLBs use vertex colors and contain no image textures. This excludes skeleton palettes, geometry, framebuffers, the office environment and renderer overhead. Individual file and triangle counts are in `CHARACTER_ASSET_MANIFEST.md`.

Evidence: `evidence/phase-3/measurements.json`, nine PNGs and `scripts/character-acceptance.cjs`. For reproduction, start the local production server on `127.0.0.1:3199` and use the same browser environment variables described below. The run verified six employee profiles and home IDs, canvas picking for PTE006, typing, CEO key movement and return, six distinct meeting destinations, all twelve routes, operational API denial and forced WebGL fallback. No browser errors or off-origin HTTP requests were recorded. Physical-GPU timing, cross-browser coverage and final art acceptance remain open.

## Phase 2 · unpopulated baseline

Chrome 158.0.8127.37, Windows, headless ANGLE Vulkan SwiftShader (software rendering). Browser viewport 1440×1000 at device scale factor 1; high-quality canvas 1152×530. The evidence JSON records actual Three.js renderer counters sampled after camera settlement, not estimated FPS or GPU timings.

| View | Draw calls | Triangles |
|---|---:|---:|
| Full headquarters | 156 | 62,810 |
| CEO office | 22 | 7,050 |
| Marketing Studio | 24 | 8,998 |
| Conference Room | 19 | 13,814 |
| AI Data Center | 13 | 6,032 |

Navigation to first observed frame: **1,669 ms**, including browser automation observation latency, in one local run. Following reset, one additional frame was recorded over an idle 1.8 s interval. This is not a sustained frame-rate benchmark. The economy preset reduced the drawing buffer to 921×424; shadows and additive halos are disabled. Real GPU performance, battery use and other browsers remain unmeasured.

Optimizations: demand-based canvas, camera invalidation during travel, reused primitive geometry/materials, per-room instanced furniture, hidden nonselected rooms on focus, procedural local textures, capped DPR. No continuous animation loop for idle overview. Data-center indicator changes only in that focus mode with motion enabled and the document visible.

## Evidence and reproduction

`docs/evidence/phase-2/measurements.json` contains the counters, camera positions, external requests and browser errors. Five neighboring PNGs are actual browser screenshots. The browser test exercised camera gestures, focused rooms, employee seat selection, reset, fullscreen, lighting and quality presets, reduced-motion navigation, dashboard routes, employee profile and the denied operations endpoint. No page exceptions, console errors or off-origin HTTP requests were recorded in that run.

Build with `pnpm build`, start `pnpm --filter @hq/web start --hostname 127.0.0.1 --port 3198`. Set `NODE_PATH` to a directory containing `playwright-core` and `BROWSER_EXE` to a local Chrome executable. Run `node scripts/office-acceptance.cjs` from the root. This overwrites the evidence with that machine's measurements. Lint, all three workspace typechecks, five unit tests and both production builds passed on the final implementation. Cross-browser and physical GPU acceptance remain manual.
## Stage C · physical Intel UHD / ANGLE D3D11
Production browser, 1280 × 720, High, six seconds of alternating movement: 422 sampled frame intervals; median 12.2 ms, p95 18.3 ms versus Stage B 12.1 / 12.2 ms. Last sampled renderer counters: 176 calls, 1,074,398 triangles. Local navigation to scene readiness: 2.694 s; 12,756,099 encoded body bytes for daylight/character resources. Samples vary; not sustained FPS or GPU timer measurements. No separate calibrated animation or VRAM benchmark. Lift travel by design takes three seconds, not including calling or boarding. Demand rendering is enabled; idle GPU power was not measured. Quality presets change pixel ratio, shadows and selected character detail; they are not independent texture/reflection/postprocessing tiers. Raw evidence: docs/evidence/stage-c/review.json.
