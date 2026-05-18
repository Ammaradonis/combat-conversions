-- Local-only Postgres bootstrap. Mirrors the extensions Neon ships out-of-the-box.
-- pg_partman is loaded conditionally (it's a contrib extension, not always available).
CREATE EXTENSION IF NOT EXISTS vector;
CREATE EXTENSION IF NOT EXISTS btree_gist;
CREATE EXTENSION IF NOT EXISTS pgcrypto;
DO $$
BEGIN
  CREATE EXTENSION IF NOT EXISTS pg_partman;
EXCEPTION WHEN OTHERS THEN
  RAISE NOTICE 'pg_partman not available locally; skipping (Neon prod has it).';
END$$;
