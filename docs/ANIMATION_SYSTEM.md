# Demonstration animation

No business event starts an animation. `Demo` owns local visual states only. Each figure independently mixes shared, lazily constructed quaternion clips for Hips, Spine, Head and the four limb chains. User-selected gestures use a short crossfade. No physical root motion comes from clips; navigation owns world translation and heading.

| Action | Visual sequence |
|---|---|
| Start | Employees: seated idle; CEO: standing |
| Travel from chair | Standing up → walking → standing or sitting down |
| Reach conference | Sitting down → meeting |
| Return home | Sitting down → seated idle |
| Demo at desk | Typing, talking or listening → seated idle |
| Demo away from chair | Idle, talking, listening or coffee break → standing after a timed gesture |

Typing/meeting/seated idle require a docked seat. Walking is driven by paths or explicit CEO keys, not an arbitrary pose selector. Meeting and coffee destinations may rest in a representative pose without an endless playback loop. Reduced motion freezes cyclic gestures, suppresses crossfades and preserves necessary route traversal. The demand canvas wakes for input, active travel and short demos. No mouth animation, mocap, finger rig or autonomous schedules are supplied.