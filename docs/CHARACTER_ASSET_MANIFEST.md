# Phase 3B sourcing review

No new distributable character asset or license. Harper and the Vinish GLB were inspected outside the project; neither was modified or shipped. See `design/phase-3b/ASSET_PIPELINE_REVIEW.md` for publisher sources, commercial conditions, exact file hashes and rejection reasons. All runtime entries below remain temporary.

# Character assets — temporary studies

**Source URL for every row:** `repo:/scripts/build-characters.mjs` (original local source; no external download). **Attribution:** PTE Intensive AI HQ project-generated character studies. **Usage:** bundled local HQ demo and regeneration from project source; no third-party artwork or likeness rights asserted, no new public redistribution license granted. Generator uses the installed Three.js MIT exporter/geometry utilities (`node_modules/three/LICENSE`). No purchases, commercial game content, portraits, reference photos or paid services.

Served URLs use `/characters/{ID}-low.glb` and `/characters/{ID}.glb`. Byte counts are binary file lengths, not compressed transfer estimates. Triangle counts are indexed triangle counts in each GLB.

| ID | Authored appearance | Low bytes / triangles | Inspection bytes / triangles |
|---|---|---:|---:|
| PTE001 | Long black hair, black executive suit | 102452 / 2585 | 457120 / 12355 |
| PTE002 | Shoulder-length brown hair, white blouse | 102452 / 2585 | 457120 / 12355 |
| PTE003 | Wavy brown hair, orange blazer | 108452 / 2745 | 482704 / 13059 |
| PTE004 | Long dark hair, muted smart-casual jacket | 102452 / 2585 | 457120 / 12355 |
| PTE005 | Bun, glasses, white blazer | 117092 / 2985 | 499984 / 13539 |
| PTE006 | Bob, glasses, black jacket with orange trim | 114092 / 2905 | 487188 / 13187 |
| CEO | Generic male executive, black suit; not a likeness | 102636 / 2586 | 457304 / 12356 |

Run `node scripts/build-characters.mjs` to regenerate. All are skeletal GLBs, not final semi-realistic characters. The rig has no finger or facial bones and no morph targets. Production skin, strand hair, tailored cloth, anatomical weight painting and motion capture remain asset limitations.