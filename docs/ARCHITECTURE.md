# Architecture

`apps/web` renders a read-only public sandbox. Its Next.js route allowlist exposes twelve screens. The dashboard illustration is a local SVG; the separate office route lazy-loads React Three Fiber and Drei. Neither scene owns task state or starts jobs. Registry search and profile inspection work locally.

`packages/domain` owns Zod schemas, fixtures, the pure approval/reservation policy and a provider-neutral generation contract. `apps/worker` runs independently of HTTP or browser lifetime. Its in-process event listener validates task state events; it is not a durable queue. `packages/tsconfig` supplies shared compiler settings.

Planned after approval: Clerk-authenticated command → server authorization → atomic task, reservation, audit and outbox write in Firestore → BullMQ/Redis → worker rechecks policy → provider adapter → committed task event → authorized read projection → scene animation. The renderer may consume projections, never privileged prompts or credentials. Sequence numbers support stale-event rejection; retries will require idempotent consumers. No live event transport, SDK execution, or adapter is installed in Phase 1.