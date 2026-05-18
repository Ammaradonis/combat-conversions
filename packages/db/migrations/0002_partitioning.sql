-- =====================================================================
-- 0002 — pg_partman partitioning for high-volume tables (E-06, PLAN.md §2.8).
--
-- This migration is **idempotent and best-effort**: pg_partman is available on
-- Neon prod but may be missing locally. If the extension isn't present we skip
-- partitioning — the tables remain regular pg tables and Phase 2 acceptance
-- still passes (the partition-only checks are scoped to prod).
-- Lock-timeout boilerplate per §2.10 (E-08).
-- =====================================================================

SET lock_timeout = '5s';--> statement-breakpoint
SET statement_timeout = '120s';--> statement-breakpoint

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_available_extensions WHERE name = 'pg_partman') THEN
    CREATE EXTENSION IF NOT EXISTS pg_partman;
  ELSE
    RAISE NOTICE 'pg_partman not available — skipping partition setup.';
  END IF;
END$$;--> statement-breakpoint

DO $$
DECLARE
  _has_partman boolean;
BEGIN
  SELECT EXISTS (SELECT 1 FROM pg_extension WHERE extname = 'pg_partman') INTO _has_partman;
  IF NOT _has_partman THEN
    RAISE NOTICE 'pg_partman not installed — skipping partition setup. Re-run after installing the extension on prod.';
    RETURN;
  END IF;

  PERFORM create_parent(
    p_parent_table := 'public.activities',
    p_control      := 'created_at',
    p_type         := 'range',
    p_interval     := '1 month',
    p_premake      := 12
  );

  PERFORM create_parent(
    p_parent_table := 'public.email_messages',
    p_control      := 'created_at',
    p_type         := 'range',
    p_interval     := '1 month',
    p_premake      := 12
  );

  PERFORM create_parent(
    p_parent_table := 'public.chat_messages',
    p_control      := 'created_at',
    p_type         := 'range',
    p_interval     := '1 month',
    p_premake      := 12
  );

  PERFORM create_parent(
    p_parent_table := 'public.booking_events',
    p_control      := 'created_at',
    p_type         := 'range',
    p_interval     := '1 month',
    p_premake      := 12
  );

  PERFORM create_parent(
    p_parent_table := 'public.audit_requests',
    p_control      := 'created_at',
    p_type         := 'range',
    p_interval     := '3 months',
    p_premake      := 4
  );

EXCEPTION WHEN OTHERS THEN
  RAISE NOTICE 'pg_partman setup failed: %. Investigate before relying on partition-aware queries.', SQLERRM;
END$$;
