# Safe local tools

Every definition carries input/output validators, ID, description, required grant, read/draft risk, approval policy, 250 ms timeout, deterministic mock estimate and handler. Grant names derive from the server's per-agent allowlist. Unknown tools, extra arguments, mismatched types and disallowed grants cannot execute. No evaluated code, filesystem access, shell, network, messaging or external writes are in the registry.

| Tool | Behavior | Allowed agents (PTE suffix) |
|---|---|---|
| knowledge.search | Find visible approved fictional documents, return versioned citations | 001–006 |
| document.read | Read one visible fixture and citation | 002, 004, 005, 006 |
| report.generate | Produce a local draft; formal requests terminate at WAITING_APPROVAL | 001, 002, 004, 005 |
| calculate | Add two bounded numbers, never evaluate expressions | 001, 003 |
| task.plan | Return proposed steps, not queue jobs | 001, 003, 006 |

Normal deterministic model turns use safe draft operations. The formal-report gate is tested using a synthetic provider turn. No route can mint human approval or authorize a formal action, even after a request reaches the gate. Reapproval/resume is deliberately not implemented without verified human identity.