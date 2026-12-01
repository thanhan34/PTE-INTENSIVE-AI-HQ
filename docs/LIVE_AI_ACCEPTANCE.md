# Phase 4B acceptance: live gate is closed

Local evidence: `docs/evidence/phase-4b/browser.json`, `chat-locked.png`, `office.png`; Phase 4A pre-change captures under `baseline/`. `scripts/ceo-browser.cjs` checks twelve production-build routes, office canvas and two blocked APIs with authentication disabled. The images show the locked interface and real office, not a signed-in or paid exchange.

`pnpm test` covers the existing 15 identity, runtime, character and domain tests. With the emulator running, `pnpm test:firestore` checks CEO identity, exact approval binding, expiry/replay, mock streaming and accounting, cross-agent isolation, concurrent independent budget caps, abort and invalid output, emergency-stop dispatch refusal and uncertain-usage recovery. No paid provider is needed. Independent repository objects read the same emulator records. This alone is not a test of cloud restore or Clerk session lifetime. The Phase 4A timeout test does not verify a real provider deadline.

Before enabling paid dispatch: sign in as the real development CEO, prove another valid Clerk user is denied, test session revocation, restart with persisted records, verify isolated cloud IAM/TTL and model entitlement, inspect operator handling of uncertain reservations, and authorize the bounded OPENAI_SETUP smoke test. No approval is implied by trial budgets. Hardware-GPU and premium character acceptance are unrelated and remain pending.
A fresh Node child process successfully loaded chat history and an outstanding reservation from the same running emulator. Emulator export/import across a database restart is still a manual check.

Final local results: 17 unit/regression tests including 2 OpenAI SDK transport fixtures, 6 emulator tests, lint clean, 4 uncached type checks and 2 uncached production builds. SDK fixtures checked streamed strict function output, usage and non-retry on 429; no OpenAI HTTP request. Browser checks are not a substitute for two real Clerk accounts.
