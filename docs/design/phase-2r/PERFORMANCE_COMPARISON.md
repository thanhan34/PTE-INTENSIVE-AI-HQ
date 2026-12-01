# C+ performance comparison

Headed Chrome 158, Windows, ANGLE Intel UHD Graphics (0xA788) D3D11, 1280 × 720 physical drawing buffer asserted before sampling. Local production app, High, DPR 1, MSAA requested, HDR and 2048 shadow map. Same browser driver, four alternating W/S segments of 1.5 s per run. Intervals are requestAnimationFrame scheduling times, not GPU timer queries, display throughput or sustained FPS. Three consecutive samples per revision in one browser; no thermal controls. See `docs/evidence/stage-c-plus/{before,after}-profile.json` and `scripts/campus-profile.cjs`.

| Revision / run | Active samples | Median ms | p95 ms | p99 ms |
|---|---:|---:|---:|---:|
| Historical B | 611 | 12.1 | 12.2 | not recorded |
| Historical C | 422 | 12.2 | 18.3 | not recorded |
| C / 1 | 564 | 12.1 | 18.0 | 18.3 |
| C / 2 | 568 | 12.1 | 12.3 | 18.2 |
| C / 3 | 569 | 12.1 | 12.4 | 18.3 |
| C+ / 1 | 842 | 6.1 | 12.2 | 12.3 |
| C+ / 2 | 856 | 6.1 | 12.2 | 12.3 |
| C+ / 3 | 843 | 6.1 | 12.2 | 12.3 |

**What caused work:** geometry inventory found 23 chairs × 39,936 triangles. Hiding just chairs removed exactly 918,528 triangles and 92 draw calls, and brought p99 to 12.3 ms. Separately, holding the shadow map static also brought p99 to 12.3 ms without reducing main-pass triangles. Hiding transparent standard materials did not: p99 remained 18.1 ms. These are single diagnostic ablations, not summed savings or proof that renderer cost explains every slow frame. Neither employees nor the human CEO walk a navigation search during this benchmark. No separate CPU attribution to React, pathfinding or animation is claimed.

**Changes:** preserve the chair's material set and UVs; simplify geometry offline to 5,187 triangles, batch by material and floor, and reuse the maps. Keep the static architecture shadow map until a cutaway or graphics setting changes. Main-pass endpoint: 176 → 98 calls and 1,074,398 → 281,035 triangles. Frustum culling remains enabled; isolated floors exclude geometry. No building-wide occlusion pass, automatic DPR controller or new GPU texture compression. Original CC0 chair remains intact. At 3,169,708 bytes the derivative costs less transfer than the original 4,125,648 bytes, but embedded textures still dominate. Material texture estimate remained 110.2 MiB (RGBA8 with mipmaps; excludes GPU environment, depth buffers and drivers). Shader/reflection complexity was not independently timed.

**Countercheck:** the separate review driver, after cycling all screenshot views, measured 12.1 / 18.2 ms median/p95 on C+; it did not measure p99. A second review run yielded 6.2 / 12.3 ms; these tour runs are not the controlled three-repeat benchmark. The final review recorded 2.830 s to local readiness and 12,033,650 encoded resource bytes for scene/characters. Do not generalize the controlled entrance benchmark to post-tour play, every room, every preset or animation-heavy meetings. A longer run with GPU timers and CPU traces is appropriate before setting a shipping performance budget.