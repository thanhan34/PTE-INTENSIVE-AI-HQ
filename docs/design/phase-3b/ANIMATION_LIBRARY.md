# PTE002 · original body motion studies

The 24 named Blender actions are embedded as separately selectable GLB clips. `docs/evidence/phase-3b/body-01/browser-checks.json` lists actual imported durations and track counts; `author.py` is their original editable generator. No imported mocap, purchased keyframes, reference-image pixels, or third-party motion redistribution. The underlying previously inventoried MakeHuman geometry/maps retain their original license. No separate grant for redistribution of project-authored motion is implied.

| Family | Delivered clips | Review scope |
|---|---|---|
| Locomotion | Idle, Breathing, Walk, Run, TurnLeft, TurnRight, StartWalk, StopWalk | In-place cycles; acceleration/deceleration envelopes, baked ankle trajectories; turn studies require host yaw. No navigation distance or foot-slide guarantee. |
| Office | SitDown, Seated, StandUp, Typing, Mouse, Reading, Monitor, Tablet | Fixed-size test seat and desk. Wrist-target approximation for seated tasks. Reading/tablet are poses without handheld props; mouse and monitor use a common working pose and need individual polish. |
| Communication | Greeting, Listening, Nod, Talking, Explaining, Thinking, Meeting, Presenting | Original procedural poses/gestures; not lip sync, speech inference or evidence of work. Shared gesture vocabulary is not final performance capture. |

Prototype actions are **technically loadable**, not all artistically accepted. Time-sampled authoring solves ankle bend and arm reach, not runtime IK. No unconstrained chair alignment, finger-to-key tracking, prop grasp, root speed matching, facial animation, or final LOD. Fixed-timestep 96 s demo video encodes 1,440 rendered browser frames at 15 fps; this is an inspection reel, not an FPS benchmark.