-- 0007 - Phase 6 live iframe comparator tables.

SET lock_timeout = '5s';--> statement-breakpoint
SET statement_timeout = '60s';--> statement-breakpoint

CREATE TABLE IF NOT EXISTS "comparator_annotations" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "project_id" uuid NOT NULL REFERENCES "projects"("id") ON DELETE cascade,
  "side" "comparator_side" NOT NULL,
  "x" numeric(6, 5) NOT NULL,
  "y" numeric(6, 5) NOT NULL,
  "scroll_ratio" numeric(6, 5) DEFAULT '0' NOT NULL,
  "device_mode" "device_mode" DEFAULT 'desktop' NOT NULL,
  "text" text NOT NULL,
  "source" "annotation_source" DEFAULT 'manual' NOT NULL,
  "created_by_id" uuid REFERENCES "users"("id") ON DELETE set null,
  "is_public" boolean DEFAULT false NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL
);--> statement-breakpoint

CREATE INDEX IF NOT EXISTS "idx_comparator_annotations_render"
  ON "comparator_annotations" USING btree ("project_id","is_public","side","device_mode");--> statement-breakpoint

CREATE TABLE IF NOT EXISTS "comparator_recordings" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "project_id" uuid NOT NULL REFERENCES "projects"("id") ON DELETE cascade,
  "lead_id" uuid REFERENCES "leads"("id") ON DELETE set null,
  "consent_log_id" uuid REFERENCES "consent_log"("id") ON DELETE set null,
  "session_id" text NOT NULL,
  "recording_id" text NOT NULL,
  "storage_key" text NOT NULL,
  "chunk_count" integer DEFAULT 0 NOT NULL,
  "duration_ms" integer DEFAULT 0 NOT NULL,
  "hmac_sha256" text,
  "events" jsonb,
  "pinned" boolean DEFAULT false NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "expires_at" timestamp with time zone,
  CONSTRAINT "comparator_recordings_recording_id" UNIQUE("recording_id")
);--> statement-breakpoint

CREATE INDEX IF NOT EXISTS "idx_comparator_recordings_project"
  ON "comparator_recordings" USING btree ("project_id","created_at");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "idx_comparator_recordings_session"
  ON "comparator_recordings" USING btree ("session_id","created_at");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "idx_comparator_recordings_lead"
  ON "comparator_recordings" USING btree ("lead_id","created_at");--> statement-breakpoint
