-- =====================================================================
-- 0001 — hand-rolled constraints and indexes that drizzle-kit can't express:
--   * Bookings exclusion constraint (no double-bookings) — PLAN.md §2.2
--   * HNSW vector index on project_embeddings — PLAN.md §2.4
-- Lock-timeout boilerplate per §2.10 (E-08).
-- =====================================================================

SET lock_timeout = '5s';--> statement-breakpoint
SET statement_timeout = '60s';--> statement-breakpoint

CREATE EXTENSION IF NOT EXISTS btree_gist;--> statement-breakpoint

-- Drop any earlier copy of the constraint so this migration is rerunnable.
ALTER TABLE "bookings" DROP CONSTRAINT IF EXISTS "bookings_no_overlap";--> statement-breakpoint

ALTER TABLE "bookings"
  ADD CONSTRAINT "bookings_no_overlap"
  EXCLUDE USING gist (
    "provider_id" WITH =,
    "event_type_id" WITH =,
    tstzrange("start_ts", "end_ts", '[)') WITH &&
  ) WHERE (status IN ('confirmed', 'pending'));--> statement-breakpoint

CREATE INDEX IF NOT EXISTS "idx_bookings_range_gist"
  ON "bookings" USING gist ("provider_id", tstzrange("start_ts", "end_ts", '[)'));--> statement-breakpoint

CREATE EXTENSION IF NOT EXISTS vector;--> statement-breakpoint

CREATE INDEX IF NOT EXISTS "idx_project_embeddings_hnsw"
  ON "project_embeddings"
  USING hnsw ("embedding" vector_cosine_ops);
