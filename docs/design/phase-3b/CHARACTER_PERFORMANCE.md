# Phase 3B measurement status

No premium asset was accepted; **one premium, mixed six and six-premium stress results are all not measured**. No FPS claim. Running the existing six temporary figures would not answer those questions.

Local binary inventory: temporary PTE002 close GLB = 457,120 bytes / 12,355 triangles; low = 102,452 bytes / 2,585 triangles. Both contain 11 joints, zero embedded images and zero morph targets. For the historical Intel UHD C+ entrance baseline see `../phase-2r/PERFORMANCE_COMPARISON.md` (three High 1280×720 samples: 6.1/12.2/12.3 ms median/p95/p99).

After source acceptance, compare the same four 1.5 s movement segments in three runs with fixed DPR/preset and a verified physical renderer. Add a portrait blink/viseme loop and workstation/meeting paths; report skin/material draws, triangles, bone and morph counts, decoded texture estimates vs transfer, load time and frame intervals. Run one premium in an isolated studio, one premium plus the other five **unchanged** in campus, and six anonymous mesh instances in an isolated stress scene with separate mixers; no extra employee IDs. Measure close vs distant updates and LOD hysteresis. Report adverse results, not only the best case.
## B2 standalone physical-adapter measurements

Headed Edge Edg/158.0.4370.45; Intel UHD ANGLE/D3D11, 1280 x 720, DPR 1, MSAA requested. Three 6 s active RAF sampling windows after 0.5 s warmup per configuration. No Hall HDR/shadow pass, navigation route or production load. These scheduling intervals do not measure isolated GPU skinning time or prove building-wide FPS.

| Fixture | Draws | Drawn tris | Joints | Three skinned draws/meshes | Median / p95 / p99 ms (run 1) | Extra setup ms |
|---|---:|---:|---:|---:|---|---:|
| one | 13 | 65602 | 53 | 8 | 6.1 / 6.2 / 6.2 | 0 |
| mixed | 18 | 130097 | 108 | 13 | 6.1 / 6.2 / 6.2 | 25 |
| six | 78 | 393612 | 318 | 48 | 6.1 / 6.1 / 6.2 | 4.4 |
Primary GLB load/parse 210.6 ms on loopback. Estimated shared decoded texture footprint 120 MiB including mip allowance, not measured VRAM. Six clones have independent mixers and share texture sources. Mixed uses the five other unmodified temporary close GLBs. glTF has seven meshes; Three splits the garment into two primitives. Double-sided transparent passes explain why renderer triangle submissions exceed asset triangles. Full per-run results: docs/evidence/phase-3b/body-01/performance.json.
