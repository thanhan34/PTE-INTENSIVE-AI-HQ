# Logical database (not provisioned)

Runtime validators in `packages/domain/src/index.ts` are authoritative. The employee seed exists in memory only.

| Collection | Document fields and constraints |
|---|---|
| departments | id, name; referenced by agent.departmentId |
| agents | PTE-prefixed ID, name, role, departmentId, professional appearance, color, read-only permissions |
| tasks | id, agentId, title, state, estimateVnd; draft / awaiting_approval / approved / running / done / failed |
| budgets | id, limitVnd, spentVnd, reservedVnd; nonnegative safe integers, spent + reserved ≤ limit |
| auditLogs | id, actor, action, target, UTC timestamp, allowed/denied |

Permissions are an enum, not caller-editable grants. A task-state event includes taskId, agentId, new state and positive sequence. Budget amounts are integer Vietnamese đồng. Before enabling storage, enforce foreign keys and compare-and-set transitions server-side; approval, reservation, immutable audit record and outbox insertion must share one transaction. A pure function result alone is not a durable approval.