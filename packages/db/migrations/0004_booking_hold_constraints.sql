-- 0004 — hold-aware booking constraints.
--
-- This is split from 0003 because Postgres cannot safely use a newly-added enum
-- value inside the same transaction that adds it. 0003 commits `holding`; this
-- migration applies the partial index and replaces the exclusion constraint.

SET lock_timeout = '5s';--> statement-breakpoint
SET statement_timeout = '60s';--> statement-breakpoint

CREATE INDEX IF NOT EXISTS "idx_bookings_expiring_holds"
  ON "bookings" USING btree ("hold_expires_at")
  WHERE status = 'holding';--> statement-breakpoint

ALTER TABLE "bookings" DROP CONSTRAINT IF EXISTS "bookings_no_overlap";--> statement-breakpoint
ALTER TABLE "bookings"
  ADD CONSTRAINT "bookings_no_overlap"
  EXCLUDE USING gist (
    "provider_id" WITH =,
    "event_type_id" WITH =,
    tstzrange("start_ts", "end_ts", '[)') WITH &&
  ) WHERE (status IN ('confirmed', 'pending', 'holding'));
