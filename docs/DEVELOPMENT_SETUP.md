# Local development

Use Node 24 and pnpm 10.32.1. In the repository root:

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Visit `http://127.0.0.1:3000`. No credentials needed. For web only: `pnpm --filter @hq/web dev`. For worker only: `pnpm --filter @hq/worker dev`; it idles independently until interrupted. If pnpm isn't on PATH, prefix commands with `npx --yes pnpm@10.32.1` in place of `pnpm`.

```sh
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm --filter @hq/web start --hostname 127.0.0.1
```

Optional Docker: `docker compose up --build` starts the web and standby worker; stop with `docker compose down`. The optional `queue-dev` profile creates isolated Redis without a host port; the worker does not connect. No Hostinger or production settings are included.

The root `.env.example` documents reserved variables. If explicitly authorized for configuration review, copy it to `apps/web/.env.local` and supply sandbox values only. The credentials path refers to a file outside the repository. Status indicates presence, not validity. No keys or projects are provisioned by these steps.

Manual acceptance: open Overview → 3D Office, rotate and zoom; search a name or PTE ID in Employees, inspect and close a profile; follow all navigation links. Empty sections are Phase 1 boundaries, not live departments performing work.