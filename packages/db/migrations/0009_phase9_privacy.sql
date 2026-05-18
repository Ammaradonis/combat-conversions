-- PLAN.md §9.15 — DSAR portal, privacy audit log, retention scaffolding.

CREATE TABLE IF NOT EXISTS dsar_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email_hash text NOT NULL,
  email_plaintext text,
  request_type text NOT NULL,         -- 'export' | 'delete' | 'restrict'
  status text NOT NULL DEFAULT 'queued',
  verification_token_hash text NOT NULL,
  verified_at timestamptz,
  completed_at timestamptz,
  download_url text,
  download_expires_at timestamptz,
  metadata jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_dsar_email_hash ON dsar_requests(email_hash);
CREATE INDEX IF NOT EXISTS idx_dsar_status ON dsar_requests(status, created_at);

CREATE TABLE IF NOT EXISTS privacy_audit_log (
  id bigserial PRIMARY KEY,
  actor text NOT NULL,                -- 'lead' | 'admin' | 'system'
  actor_id text,
  event text NOT NULL,                -- 'consent_granted' | 'dsar_export' | 'dsar_delete' | ...
  email_hash text,
  ip_hash text,
  scope text,
  metadata jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_privacy_audit_event ON privacy_audit_log(event, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_privacy_audit_email_hash ON privacy_audit_log(email_hash, created_at DESC);

-- Append-only: deny UPDATE / DELETE on privacy_audit_log via a trigger so
-- even an authenticated admin cannot rewrite history without a DB-level
-- migration.
CREATE OR REPLACE FUNCTION privacy_audit_log_no_mutate() RETURNS trigger AS $$
BEGIN
  RAISE EXCEPTION 'privacy_audit_log is append-only';
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_privacy_audit_log_no_update ON privacy_audit_log;
CREATE TRIGGER trg_privacy_audit_log_no_update
  BEFORE UPDATE OR DELETE ON privacy_audit_log
  FOR EACH ROW EXECUTE FUNCTION privacy_audit_log_no_mutate();
