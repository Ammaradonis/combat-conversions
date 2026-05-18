# Postgres Migration Safety

Phase 2 migrations are forward-only and must be safe to run against the active Neon branch.

## Required Checks

- Run `pnpm db:generate` only from `packages/db` schema changes.
- Every migration starts with `SET lock_timeout = '5s'` and `SET statement_timeout`.
- Run Squawk on SQL before review: `squawk lint packages/db/migrations/*.sql`.
- Run migrations against a shadow Neon branch before production.
- Replay the production-shaped shadow fixture with `pnpm --filter @cc/db seed:shadow`
  (10k projects, 1M activities by default).
- Run `pnpm db:perf` against the shadow branch and upload `.tmp/db-perf` as the query-plan artifact.

## Safe Patterns

- Add columns as nullable first, backfill in a separate job, then set `NOT NULL`.
- Build hot indexes with `CONCURRENTLY` once a table is live and large.
- Rename columns with add-new, write-both, read-new, drop-old over two releases.
- Never drop tables or columns without an export and rollback recipe attached to the PR.

## Production Entry

Production migrations use the direct, unpooled Neon connection string. PgBouncer transaction mode is reserved for workers and must not run DDL.
