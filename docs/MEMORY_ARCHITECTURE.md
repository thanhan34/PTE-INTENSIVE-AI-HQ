# Memory and local knowledge

`MemoryRepository` and `KnowledgeRepository` are read ports. In-memory implementations isolate storage from execution. A future Firebase adapter must enforce the same predicates server-side; no Firebase client is initialized. No write port is exposed to an agent.

| Scope | Trusted namespace |
|---|---|
| Company | Fixed demo company |
| Department | Registry department ID |
| Personal | Registry employee ID |
| Project | Explicit shared demo project assignment |
| Conversation | Employee ID plus server-issued conversation/run identifier |

Records carry provenance, source, version, UTC creation/expiry and sensitivity. Only unexpired, non-future demo-classified records in the exact namespace are returned. A role cannot browse another agent, department or conversation. Read results are copied. Retrieval is capped; switching off memory affects the current run only. Caller-provided conversation snippets are transient untrusted input, not automatically saved chat history. Bounded run output history can contain prompt excerpts: never enter sensitive data.

KB documents have version, source reference, source date, fictional provenance, department ACL and demo approval status. Search and direct reads apply the same filters. `demo-approved` is fixture metadata, not a signed decision by An Đoàn. Only an invented report outline is seeded. There are no student records, real policies, prices, external fetches or migration requirements. Citation metadata must match an authorized document actually observed during execution. That verifies provenance, not factual entailment; mock research explicitly abstains from external policy claims.