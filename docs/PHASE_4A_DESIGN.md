# Phase 4A · local intelligence engine

Baseline: seven passing tests, three successful typecheck tasks, lint clean and two cached production build tasks. Phase 1 supplied identity, pure approval and budget schemas. The Phase 2 office and Phase 3 character demonstration had no provider, retrieval repository, durable job transport or execution ledger. The worker was in standby. Premium semi-realistic character replacement and physical-GPU acceptance remain separate visual work, not agent-runtime blockers.

`packages/runtime` is a server-side TypeScript library, independent of React and Three. The web adapter invokes it directly inside a loopback sandbox. The worker's explicit `pnpm --filter @hq/worker demo` command runs the same engine independently. They do **not** share state across processes. This is not a background job service or an authenticated business system.

## Run locally (PowerShell, repository root)

```powershell
$env:HQ_LOCAL_SANDBOX='1'
pnpm --filter @hq/web dev
```

Keep the server bound to `127.0.0.1`; do not proxy or publish it. Open `/models` or `/employees`. Select an employee, complexity, tier, memory inclusion and a per-run cap. Try PTE005 and inspect the fixture citation; repeat with a cap of 1 for a rejection. Navigate to `/office` to see a labeled state badge. Delete the environment setting and restart to disable. Without opt-in the twelve read-only routes still render. Console options affect only the next local run.

## Review artifacts

- [Configuration](evidence/phase-4a/employee-configuration.png) · [Structured output](evidence/phase-4a/research-trace.png) · [Office projection](evidence/phase-4a/office-projection.png)
- [Browser evidence](evidence/phase-4a/acceptance.json); reproduce with `scripts/runtime-acceptance.cjs`, production servers on ports 3204 (opt-in) and 3205 (off), local `BROWSER_EXE` and `NODE_PATH` for `playwright-core`.
- `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm exec turbo build --force`. No model credentials required.

Phase 4B, Phase 5, deployment, payment, live integrations and external actions are not authorized.