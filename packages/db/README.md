# `@cc/db` — Drizzle schema + clients

The single source of truth for Combat Conversions' Postgres layer. Both Payload 3 and
the rest of the Next.js app read/write through this package; there is one migration
history shared between them.

## Driver selection

| Use case                                          | Client to import  | Notes                                                          |
| ------------------------------------------------- | ----------------- | -------------------------------------------------------------- |
| RSC reads, server actions, edge route handlers    | `db` (Neon HTTP)  | Stateless fetch-per-request; no pool to drain.                 |
| Analytics dashboards, lead-score recompute        | `dbReplica`       | Read-only replica; tagged with `@cc/db/replica`.               |
| Migrations (`drizzle-kit migrate`)                | direct connection | PgBouncer transaction-mode breaks `CREATE INDEX CONCURRENTLY`. |
| Audit worker, BullMQ workers, long crons (Fly.io) | Neon Pooler       | Use `?pgbouncer=true&connect_timeout=10`.                      |

## Migrations

- `pnpm db:generate` — generate a new SQL migration from schema changes.
- `pnpm db:migrate` — apply outstanding migrations against `DATABASE_URL`.
- `pnpm db:push` — push schema directly (dev only — never on prod).
- `pnpm db:studio` — open Drizzle Studio.

Phase 2 adds the safety gate in `docs/migrations.md`: Squawk linting, a shadow
Neon branch replay, and `pnpm db:perf` before production DDL. Use
`pnpm db:migrate:prod` from the repo root for the confirmation-gated prod path.

## Hot-query budget

`perf.queries.ts` lists every hot path with its p95 budget. CI runs
`EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON)` against a shadow DB on every PR
(wired in `.github/workflows/db-perf.yml` per Phase 2 §2.11 / E-09).

## Conversion Intelligence + DSAR coverage

`schema/conversion-intelligence.ts` owns the Phase 2 CIE tables from PLAN.md
§2.12, including proof deltas, comparator telemetry, beacon data, revenue
models, lead intelligence, snapshot health checks, and scope budgets. Visitor
identity coverage lives in `dsar-fixtures.ts`; any CIE table that stores a
`leadId`, `sessionId`, `recordingId`, or email-derived hash must be added there
before the schema change is accepted.
