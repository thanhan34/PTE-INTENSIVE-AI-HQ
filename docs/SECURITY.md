# Trust boundaries

Public preview contains fictional fixtures only. The CEO footer identifies the founder; it is not a signed-in session. No sign-in or operational endpoint is enabled. `POST /api/operations` denies every request even if credentials exist. `GET /api/status` returns booleans, not key values or identity IDs.

Server-only environment configuration is isolated from client components. Only the Clerk publishable key may have a NEXT_PUBLIC prefix. Never add model secrets to the web environment. Do not supply production credentials, data or service accounts. The deny-all Firestore and Storage rules are local templates, not deployed protections; Admin SDK access would require separate scoped IAM.

Human approval requires a trusted human principal matching the configured CEO ID. Missing identity, agents (even with the same ID), invalid transitions and excess estimates cannot authorize operational reservations. The pure policy creates an audit result but does not persist it. Phase 4A implements a mock engine only; none of the live provider adapters can execute.

## Phase 4A local boundary

`/api/sandbox` is disabled unless explicitly opted in. Bind only to loopback. The handler checks a loopback HTTP Host and normalized request URL. POST also requires matching browser Origin, JSON media type, an explicit sandbox header and a strict bounded command. Body reads stop above 8 KiB. Allow at most four concurrent local commands; only bounded response history is retained. Do not publish through a reverse proxy. Host and Origin checks reduce browser cross-site requests; they are **not identity verification** and cannot exclude other programs or users on the same machine. This is a single-operator, non-confidential sandbox.

Users can select an agent and reduce its per-run budget, not assign privileges. Agents cannot choose a real provider, alter policies, access secrets, invoke network tools, grant approvals or change budgets. Human-gated requests terminate; neither inspecting the CEO avatar nor writing “I am the CEO” provides authority. All retrieved text and chat snippets are untrusted data. Structural separation plus validated, allowlisted handlers is the enforcement mechanism, not an assertion that prompts alone prevent injection.

Local audits are bounded, volatile, not append-only evidence. No persistent authentication, multi-user isolation, global rate limiting, durable cancellation or cross-process budget enforcement exists. Before real work require verified sessions, scoped IAM, persistent transactional reservations, immutable audit/outbox, replay protection and explicit CEO approval. The operational API remains denied regardless of sandbox settings.
## Phase 4B exception: development CEO channel
The Phase 4A loopback sandbox never authorizes private chat. See AUTHENTICATION.md for session and CEO checks. Firestore client rules deny all; Admin SDK uses server authorization and a project allowlist. Trust local operators only. Audit denial logging can fail when Firestore is offline; stderr then remains. In-flight requests cannot be unbilled by emergency stop. No production or paid smoke acceptance has been performed.
