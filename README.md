# Combat Conversions

> Live before / after portfolio for the only martial-arts-niche website-revamp specialist who lets you drag the divider yourself.

[`PLAN.md`](./PLAN.md) is the canonical 10-phase implementation blueprint plus the
30-enhancement spine (E-01 → E-30). This README is the fast-start guide.

## Quick start

```bash
pnpm install
cp .env.example .env.local       # then fill in (or `doppler setup`)
pnpm dev                          # http://localhost:3000
```

- **Public site** → `http://localhost:3000`
- **Payload admin** → `http://localhost:3000/admin`
- **Health probe** → `http://localhost:3000/healthz`
- **CI health probe** → `http://localhost:3000/api/healthz`

## Repo layout

```
apps/
  web/              # Next.js 16 + Payload 3 admin + CRM + booking
  audit-worker/     # Fly.io Node service: Playwright + Lighthouse (Phase 8)
packages/
  ui/               # shadcn/ui v2 fork + Aceternity + Magic UI + Combat Calendar + Comparator
  booking-core/     # Headless TS engine — slot generation, RRULE, conflicts (Phase 4)
  crm-core/         # Headless TS — lead scoring, pipeline transitions (Phase 5)
  db/               # Drizzle schema + migrations (single source of truth)
  ai/               # Vercel AI SDK wrappers + prompts + evals (Phase 8)
  comparator-protocol/  # Zod schemas + sync-bridge for the iframe protocol (E-01, Phase 6)
  config/           # Shared tsconfig / eslint / prettier / tailwind preset
snapshots/          # 50 child Cloudflare Pages projects (one per old/new site)
.github/workflows/  # CI/CD
docs/               # Living documentation
scripts/            # Operational scripts (chaos, betterstack seed, migrate, seed)
```

## Common scripts

| Command              | What it does                                    |
|---------------------|--------------------------------------------------|
| `pnpm dev`          | Start `apps/web` in Turbopack hot-reload         |
| `pnpm build`        | Production build of the entire workspace         |
| `pnpm lint`         | ESLint flat config across all packages           |
| `pnpm typecheck`    | `tsc --noEmit` everywhere                        |
| `pnpm test`         | Vitest unit tests                                |
| `pnpm e2e`          | Playwright E2E (uses local dev server)           |
| `pnpm db:migrate`   | Apply Drizzle migrations to `DATABASE_URL`       |
| `pnpm db:studio`    | Open Drizzle Studio                               |
| `pnpm chaos`        | Run a chaos scenario (E-04, opt-in)              |
| `pnpm format`       | Prettier write across the repo                   |

## Branch policy

| Branch                | Deploys to                            |
|----------------------|----------------------------------------|
| `main`               | Cloudflare Workers production (`combatconversions.online`) |
| `dev`                | Cloudflare Workers staging               |
| `feat/*` / `fix/*`   | Cloudflare preview, Neon DB branch per PR |

Conventional Commits enforced via `commitlint`. Pre-commit runs lint-staged
(Prettier + ESLint --fix). Squash-merge into `main`.

## Deploy

`main` push → GitHub Actions → `pnpm --filter web run build:cf` →
OpenNext Cloudflare adapter → Sigstore-signed Worker artifact →
`wrangler deploy` → smoke-test against `/healthz`. See
`.github/workflows/deploy-web.yml` and `.github/workflows/verify-deploy.yml`.

## Documentation

- [`PLAN.md`](./PLAN.md) — the 10-phase blueprint + E-01 → E-30 spine
- [`docs/secrets.md`](./docs/secrets.md) — Doppler / `.env.local` policy
- [`docs/local-dev.md`](./docs/local-dev.md) — offline-friendly dev setup
- [`docs/observability.md`](./docs/observability.md) — Sentry / PostHog / Better Stack
- [`docs/chaos/README.md`](./docs/chaos/README.md) — fault-injection scenarios (E-04)
- [`docs/security/README.md`](./docs/security/README.md) — supply-chain posture (E-29)

## License

Proprietary. © Combat Conversions, San Diego, CA.
