# Daylight Hall — Stage B review only

Open `/office` in the local app. Reception is the default 1.65 m perspective. Select the free walkthrough, focus the canvas, use WASD/arrows and drag to look; the orthographic view removes the roof. The existing HQ button opens the unmodified character demonstrations, profiles, seat reservations and human CEO controller. Those characters do not populate this architectural prototype. No other campus area was built.

## Actual browser evidence

Eight full-screen 1920 × 1080 captures in `../../evidence/phase-2r-b/`: `01-entrance`, `02-reception`, `03-hall`, `04-suite-entry`, `05-founder-desk`, `06-project-floor`, `07-overview`, `08-walkthrough` (PNG). Last view follows a keyboard movement. `measurements.json` contains the production browser run; `scripts/daylight-capture.cjs` reproduces it with local Chrome and playwright-core. The browser requested only same-origin assets. Expected denied sandbox requests are not page exceptions.

## Asset manifest

Per-file byte sizes and SHA-256 values are in `stage-b-assets.json`. Original campus shell, furniture details and display graphics are authored in Three.js, not presented as Blender or commissioned assets. Material batching, shared chair geometry and demand rendering limit cost. No paid assets or Tesla marks.

| Asset | Creator and source | License / modifications |
|---|---|---|
| Upholstered Sheen Chair | Eric Chadwick / Wayfair, KhronosGroup/glTF-Sample-Assets, Models/SheenChair | CC0 model, included upstream license document CC BY 4.0; scaled and reused |
| Potted Plant 01 | Rico Cilliers, https://polyhaven.com/a/potted_plant_01 | CC0; local glTF and 1K maps, pebble mesh hidden |
| Concrete Floor 02 | Rob Tuytel, https://polyhaven.com/a/concrete_floor_02 | CC0; albedo contrast reduced, normal and roughness retained |
| Modern Buildings | Greg Zaal, https://polyhaven.com/a/modern_buildings | CC0; local 1K HDR environment and background |

## Measured limits and acceptance

SwiftShader, not a physical GPU. One local run took 3.281 s to the ready canvas; zero additional frames in two seconds settled. Render-counter samples are previous rendered frames, **not synchronized per-camera benchmarks**. Sample range: 25–62 draw calls, 91,548–490,608 triangles, 29 resident texture objects (not measured GPU memory bytes). No hardware FPS, baked GI or photorealism certification. Exterior beyond the forecourt is a photographic panorama without parallax. Single prototype quality configuration; the four proposed shipping tiers, dedicated task-chair family and physical-GPU acceptance remain pending. The local asset set exceeds the concept's 8 MiB critical transfer aspiration; no throttled-network acceptance claim. Use the desk's nameplate, floor contact, ceiling depth, and view across the street to judge the quality at full size.

Validation: lint, 4 workspace typechecks, 18 unit/regression tests and 2 production builds passed. All 12 routes returned HTTP 200; operational POST remained 403. Existing office switch loaded its camera; full historical character and Firestore acceptance suites were not re-run for this visual-only branch. Stop before Stage C.