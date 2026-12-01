# Runtime lifecycle

1. Validate a strict request and resolve a known employee. The browser cannot supply grants, a CEO principal, model prices, tools or engine limits.
2. Allocate a run UUID; emit IDLE and QUEUED. Read only allowed namespaces. The versioned instructions and untrusted context occupy separate fields.
3. Route to an approved mock tier and synchronously reserve the maximum permitted mock cost. Reject before generation if any cap fails.
4. Run at most three model turns, with **zero retries**, a 3 s overall timeout, a 1,300-unit aggregate limit and 300-unit per-response cap. Injected dependencies allow deterministic error-path tests. Provider output must be a strict tool request or structured result. Each tool request is independently validated, authorized, bounded and audited.
5. Check citations against visible document metadata and observed tool results. Reconcile in `finally`. A run ends COMPLETED, FAILED, CANCELLED, WAITING_APPROVAL or BUDGET_EXCEEDED; no automatic retry, escalation or resumption.

`AbortSignal` propagates cancellation. An asynchronous race bounds a provider that ignores cancellation; it does not kill uncooperative CPU-bound JavaScript. Only trusted bounded local handlers are installed. Charges for attempted mock input and accepted output remain on cancellation. Invalid request envelopes produce HTTP 400 before execution.

Events are validated `sandbox.execution.state` records: employee ID, run ID, sequence, timestamp, state and mandatory sandbox marker. The injected sink receives them in order. The web adapter keeps the most recent 180 events and 12 run results in memory. The office polls a snapshot every five seconds while visible: short intermediate states can be missed. The display maps states to Vietnamese labels; it **does not** dispatch movement, meetings or poses. Phase 1 task-state contracts remain independent.