-- 0006 — Phase 5 Combat CRM runtime tables.

SET lock_timeout = '5s';--> statement-breakpoint
SET statement_timeout = '60s';--> statement-breakpoint

ALTER TYPE "public"."activity_type" ADD VALUE IF NOT EXISTS 'booking_abandoned';--> statement-breakpoint
ALTER TYPE "public"."activity_type" ADD VALUE IF NOT EXISTS 'email_replied';--> statement-breakpoint
ALTER TYPE "public"."activity_type" ADD VALUE IF NOT EXISTS 'lead_belt_promoted';--> statement-breakpoint
ALTER TYPE "public"."activity_type" ADD VALUE IF NOT EXISTS 'lead_intelligence_refreshed';--> statement-breakpoint
ALTER TYPE "public"."activity_type" ADD VALUE IF NOT EXISTS 'sequence_step';--> statement-breakpoint
ALTER TYPE "public"."activity_type" ADD VALUE IF NOT EXISTS 'session_annotation_added';--> statement-breakpoint

DO $$ BEGIN
  CREATE TYPE "public"."sequence_node_kind" AS ENUM('trigger', 'wait', 'condition', 'action', 'branch');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;--> statement-breakpoint

DO $$ BEGIN
  CREATE TYPE "public"."sequence_run_status" AS ENUM('running', 'paused', 'completed', 'errored');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;--> statement-breakpoint

DO $$ BEGIN
  CREATE TYPE "public"."next_best_action_kind" AS ENUM('send_email', 'send_sms', 'enroll_in_sequence', 'book_call', 'send_audit_link', 'wait', 'mark_lost');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;--> statement-breakpoint

DO $$ BEGIN
  CREATE TYPE "public"."next_best_action_feedback_decision" AS ENUM('do_it', 'edit_first', 'dismiss');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;--> statement-breakpoint

CREATE TABLE IF NOT EXISTS "email_templates" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "slug" text NOT NULL UNIQUE,
  "name" text NOT NULL,
  "subject" text NOT NULL,
  "preview_text" text,
  "body_html" text NOT NULL,
  "body_text" text NOT NULL,
  "variables" jsonb DEFAULT '[]'::jsonb NOT NULL,
  "is_active" boolean DEFAULT true NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL
);--> statement-breakpoint

CREATE INDEX IF NOT EXISTS "idx_email_templates_active" ON "email_templates" USING btree ("is_active","slug");--> statement-breakpoint

CREATE TABLE IF NOT EXISTS "sequences" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "name" text NOT NULL,
  "description" text,
  "is_active" boolean DEFAULT true NOT NULL,
  "owner_id" uuid REFERENCES "users"("id") ON DELETE set null,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL
);--> statement-breakpoint

CREATE INDEX IF NOT EXISTS "idx_sequences_active" ON "sequences" USING btree ("is_active");--> statement-breakpoint

CREATE TABLE IF NOT EXISTS "sequence_nodes" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "sequence_id" uuid NOT NULL REFERENCES "sequences"("id") ON DELETE cascade,
  "kind" "sequence_node_kind" NOT NULL,
  "label" text,
  "config" jsonb DEFAULT '{}'::jsonb NOT NULL,
  "position" jsonb DEFAULT '{"x":0,"y":0}'::jsonb NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL
);--> statement-breakpoint

CREATE INDEX IF NOT EXISTS "idx_sequence_nodes_sequence" ON "sequence_nodes" USING btree ("sequence_id");--> statement-breakpoint

CREATE TABLE IF NOT EXISTS "sequence_edges" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "sequence_id" uuid NOT NULL REFERENCES "sequences"("id") ON DELETE cascade,
  "from_node_id" uuid NOT NULL REFERENCES "sequence_nodes"("id") ON DELETE cascade,
  "to_node_id" uuid NOT NULL REFERENCES "sequence_nodes"("id") ON DELETE cascade,
  "branch_label" text,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  CONSTRAINT "sequence_edges_unique" UNIQUE("sequence_id","from_node_id","to_node_id","branch_label")
);--> statement-breakpoint

CREATE INDEX IF NOT EXISTS "idx_sequence_edges_sequence" ON "sequence_edges" USING btree ("sequence_id");--> statement-breakpoint

CREATE TABLE IF NOT EXISTS "sequence_runs" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "sequence_id" uuid NOT NULL REFERENCES "sequences"("id") ON DELETE cascade,
  "lead_id" uuid NOT NULL REFERENCES "leads"("id") ON DELETE cascade,
  "current_node_id" uuid REFERENCES "sequence_nodes"("id") ON DELETE set null,
  "status" "sequence_run_status" DEFAULT 'running' NOT NULL,
  "started_at" timestamp with time zone DEFAULT now() NOT NULL,
  "last_step_at" timestamp with time zone,
  "error" text
);--> statement-breakpoint

CREATE INDEX IF NOT EXISTS "idx_sequence_runs_lead" ON "sequence_runs" USING btree ("lead_id","started_at");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "idx_sequence_runs_active" ON "sequence_runs" USING btree ("sequence_id","status");--> statement-breakpoint

CREATE TABLE IF NOT EXISTS "sequence_step_logs" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "run_id" uuid NOT NULL REFERENCES "sequence_runs"("id") ON DELETE cascade,
  "node_id" uuid NOT NULL REFERENCES "sequence_nodes"("id") ON DELETE cascade,
  "attempt" integer DEFAULT 1 NOT NULL,
  "status" text NOT NULL,
  "output" jsonb,
  "error" text,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  CONSTRAINT "sequence_step_logs_idempotency" UNIQUE("run_id","node_id","attempt")
);--> statement-breakpoint

CREATE INDEX IF NOT EXISTS "idx_sequence_step_logs_run" ON "sequence_step_logs" USING btree ("run_id","created_at");--> statement-breakpoint

CREATE TABLE IF NOT EXISTS "nba_feedback" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "lead_id" uuid NOT NULL REFERENCES "leads"("id") ON DELETE cascade,
  "action" "next_best_action_kind" NOT NULL,
  "decision" "next_best_action_feedback_decision" NOT NULL,
  "suggestion" jsonb NOT NULL,
  "reason" text,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);--> statement-breakpoint

CREATE INDEX IF NOT EXISTS "idx_nba_feedback_lead" ON "nba_feedback" USING btree ("lead_id","created_at");
