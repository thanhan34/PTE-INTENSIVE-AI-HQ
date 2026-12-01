# Stage C · local review candidate

Open `/office`. The default scene is the two-storey campus; the existing office button still opens the original HQ. No runtime, persistence, authentication or authorization code changed in this revision. Browser status was mock, not connected to production.

## Evidence

`docs/evidence/stage-c/campus-walk.webm` is one uninterrupted 94.96-second, 1280 × 720 VP9 browser recording. The input driver reads positions but does not set actor or camera coordinates. `walk.json` records markers: reception, employee profile, stairs, executive rooms, lift descent, third-person CEO and isolated floors. The twenty numbered JPEGs cover the requested views including each employee individually. `review.json` includes local route checks and the short hardware sample. Reproduce with `scripts/campus-review.cjs` and `scripts/campus-walk.cjs`, local Chrome (`BROWSER_EXE`), Playwright Core, and the built web app on loopback port 3241. Do not point these drivers at production.

ESLint passed, four workspace type checks passed, 24 unit/regression tests and six isolated Firestore emulator tests passed. Both build tasks succeeded. All twelve page routes returned 200; unauthenticated CEO and operations POSTs returned 403. No page exceptions were recorded. These results are not aesthetic approval or a general security audit.

## Limitations for review

Interiors are original architectural studies using shared finishes and temporary rigs, not final digital humans or commissioned room-specific furniture. The upper floor is a gallery with glazed partitions, not a fully enclosed set of private suites. The automatic entrance works; the relocated suite does not yet reproduce the Stage B sliding suite door. Seat interaction changes CEO eye height/pose but does not align to an exact chair socket. Camera focus is an anchor, not continuous following of a moving employee. No independent department/workstation highlighting, repeat meeting reset, streamed floors, or per-preset reflection/postprocessing pipeline is claimed. The promenade outside is not navigable terrain. Visual and feature acceptance remain open.

## Rollback

`rollback/pre-stage-c` records `d9877c8` on the redesign branch before edits. Inspect it without resetting or overwriting the working tree: `git worktree add --detach ../pte-hq-stage-b rollback/pre-stage-c`. The original HQ also remains selectable without switching Git revisions. No merge, push, deployment, paid asset or live AI action is part of this review.