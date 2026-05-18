SET lock_timeout = '5s';--> statement-breakpoint
SET statement_timeout = '120s';--> statement-breakpoint

CREATE TYPE "public"."annotation_source" AS ENUM('ai', 'manual');--> statement-breakpoint
CREATE TYPE "public"."comparator_side" AS ENUM('old', 'new', 'live');--> statement-breakpoint
CREATE TYPE "public"."device_mode" AS ENUM('desktop', 'tablet', 'mobile');--> statement-breakpoint
CREATE TYPE "public"."generated_asset_status" AS ENUM('queued', 'running', 'ready', 'failed', 'expired');--> statement-breakpoint
CREATE TYPE "public"."lead_enrichment_status" AS ENUM('queued', 'running', 'succeeded', 'failed');--> statement-breakpoint
CREATE TYPE "public"."lead_enrichment_trigger" AS ENUM('created', 'nightly', 'pre_call', 'manual');--> statement-breakpoint
CREATE TYPE "public"."offer_experiment_status" AS ENUM('draft', 'active', 'paused', 'archived');--> statement-breakpoint
CREATE TYPE "public"."performance_delta_source" AS ENUM('deploy', 'nightly', 'manual');--> statement-breakpoint
CREATE TYPE "public"."phase_scope_status" AS ENUM('planned', 'active', 'shipped', 'deferred', 'killed');--> statement-breakpoint
CREATE TYPE "public"."project_version_kind" AS ENUM('old', 'iteration', 'new', 'live');--> statement-breakpoint
CREATE TYPE "public"."score_entity_type" AS ENUM('audit', 'project', 'beacon');--> statement-breakpoint
CREATE TYPE "public"."similarity_source_type" AS ENUM('audit', 'lead', 'project');--> statement-breakpoint
CREATE TYPE "public"."snapshot_run_status" AS ENUM('queued', 'running', 'succeeded', 'failed');--> statement-breakpoint
ALTER TYPE "public"."booking_status" ADD VALUE 'holding' BEFORE 'pending';--> statement-breakpoint
CREATE TABLE "academy_benchmarks" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"niche" "niche" NOT NULL,
	"city" text,
	"region" text,
	"sample_size" integer NOT NULL,
	"metric_key" text NOT NULL,
	"p10" numeric,
	"p25" numeric,
	"p50" numeric,
	"p75" numeric,
	"p90" numeric,
	"top_performer_value" numeric,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "academy_benchmarks_metric" UNIQUE("niche","city","region","metric_key")
);
--> statement-breakpoint
CREATE TABLE "audit_embeddings" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"audit_request_id" uuid NOT NULL,
	"chunk" text NOT NULL,
	"embedding" vector(1536) NOT NULL,
	"feature_summary" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "beacon_events" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"beacon_site_id" uuid NOT NULL,
	"beacon_session_id" uuid,
	"consent_log_id" uuid,
	"session_id" text NOT NULL,
	"event_name" text NOT NULL,
	"page_path" text,
	"data" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "beacon_reports" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"beacon_site_id" uuid NOT NULL,
	"report_date" timestamp with time zone NOT NULL,
	"summary" jsonb NOT NULL,
	"recommendations" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "beacon_reports_site_date" UNIQUE("beacon_site_id","report_date")
);
--> statement-breakpoint
CREATE TABLE "beacon_sessions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"beacon_site_id" uuid NOT NULL,
	"consent_log_id" uuid,
	"session_id" text NOT NULL,
	"user_agent_hash" text,
	"referrer" text,
	"landing_path" text,
	"first_seen_at" timestamp with time zone DEFAULT now() NOT NULL,
	"last_seen_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "beacon_sessions_site_session" UNIQUE("beacon_site_id","session_id")
);
--> statement-breakpoint
CREATE TABLE "beacon_sites" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"lead_id" uuid,
	"audit_request_id" uuid,
	"site_url" text NOT NULL,
	"install_token_hash" text NOT NULL,
	"status" "generated_asset_status" DEFAULT 'queued' NOT NULL,
	"starts_at" timestamp with time zone DEFAULT now() NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "beacon_sites_token_hash" UNIQUE("install_token_hash")
);
--> statement-breakpoint
CREATE TABLE "byo_comparator_runs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"audit_request_id" uuid NOT NULL,
	"old_snapshot_url" text NOT NULL,
	"generated_snapshot_url" text NOT NULL,
	"cloudflare_project_ids" jsonb NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"status" "generated_asset_status" DEFAULT 'queued' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "click_targets" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"project_id" uuid NOT NULL,
	"side" "comparator_side" NOT NULL,
	"selector_hash" text NOT NULL,
	"label" text,
	"role" text,
	"x" integer NOT NULL,
	"y" integer NOT NULL,
	"width" integer NOT NULL,
	"height" integer NOT NULL,
	"cta_kind" text,
	"last_seen_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "click_targets_project_selector" UNIQUE("project_id","side","selector_hash")
);
--> statement-breakpoint
CREATE TABLE "consent_log" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"session_id" text,
	"lead_id" uuid,
	"email_hash" text,
	"purpose" text NOT NULL,
	"granted" boolean NOT NULL,
	"policy_version" text NOT NULL,
	"metadata" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "conversion_coefficients" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"metric_key" text NOT NULL,
	"niche" "niche",
	"source" text NOT NULL,
	"coefficient" numeric(10, 6) NOT NULL,
	"min_value" numeric,
	"max_value" numeric,
	"confidence" numeric(5, 4) NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "conversion_coefficients_metric" UNIQUE("metric_key","niche","source")
);
--> statement-breakpoint
CREATE TABLE "dojo_pulse_scores" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"entity_type" "score_entity_type" NOT NULL,
	"entity_id" uuid NOT NULL,
	"score" integer NOT NULL,
	"inputs" jsonb NOT NULL,
	"component_scores" jsonb NOT NULL,
	"confidence" numeric(5, 4) NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "heatmap_aggregates" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"project_id" uuid NOT NULL,
	"version_id" uuid,
	"side" "comparator_side" NOT NULL,
	"device_mode" "device_mode" NOT NULL,
	"zone_key" text NOT NULL,
	"click_count" integer DEFAULT 0 NOT NULL,
	"dead_click_count" integer DEFAULT 0 NOT NULL,
	"rage_click_count" integer DEFAULT 0 NOT NULL,
	"hover_ms" integer DEFAULT 0 NOT NULL,
	"dwell_ms" integer DEFAULT 0 NOT NULL,
	"scroll_depth_p50" numeric(6, 5),
	"scroll_depth_p90" numeric(6, 5),
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "heatmap_aggregates_zone" UNIQUE("project_id","version_id","side","device_mode","zone_key")
);
--> statement-breakpoint
CREATE TABLE "highlight_moments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"project_id" uuid NOT NULL,
	"version_id" uuid,
	"label" text NOT NULL,
	"description" text,
	"scroll_ratio" numeric(6, 5),
	"divider_ratio" numeric(6, 5),
	"device_mode" "device_mode" DEFAULT 'desktop' NOT NULL,
	"duration_ms" integer DEFAULT 0 NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"is_public" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "intent_timeline_explanations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"lead_id" uuid NOT NULL,
	"score" integer NOT NULL,
	"why_hot" jsonb NOT NULL,
	"top_signals" jsonb NOT NULL,
	"generated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "interaction_events" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"session_id" text NOT NULL,
	"consent_log_id" uuid,
	"lead_id" uuid,
	"project_id" uuid NOT NULL,
	"version_id" uuid,
	"side" "comparator_side" NOT NULL,
	"event_type" text NOT NULL,
	"x" integer,
	"y" integer,
	"scroll_ratio" numeric(6, 5),
	"divider_ratio" numeric(6, 5),
	"viewport" jsonb NOT NULL,
	"data" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "lead_belt_promotions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"lead_id" uuid NOT NULL,
	"from_belt" text NOT NULL,
	"to_belt" text NOT NULL,
	"reason" text NOT NULL,
	"score_before" integer NOT NULL,
	"score_after" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "lead_enrichment_runs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"lead_id" uuid NOT NULL,
	"trigger" "lead_enrichment_trigger" NOT NULL,
	"status" "lead_enrichment_status" DEFAULT 'queued' NOT NULL,
	"cost_cents" integer DEFAULT 0 NOT NULL,
	"findings" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "lead_intelligence" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"lead_id" uuid NOT NULL,
	"tech_stack" jsonb NOT NULL,
	"sophistication_level" text NOT NULL,
	"pain_points" jsonb NOT NULL,
	"likely_budget_range" text,
	"urgency_score" integer DEFAULT 0 NOT NULL,
	"objection_predictions" jsonb NOT NULL,
	"proposal_scaffold" jsonb NOT NULL,
	"refreshed_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "lead_intelligence_lead" UNIQUE("lead_id")
);
--> statement-breakpoint
CREATE TABLE "offer_experiment_assignments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"kit_id" uuid NOT NULL,
	"session_id" text NOT NULL,
	"lead_id" uuid,
	"consent_log_id" uuid,
	"variant" text NOT NULL,
	"assigned_at" timestamp with time zone DEFAULT now() NOT NULL,
	"converted_at" timestamp with time zone,
	CONSTRAINT "offer_assignments_kit_session" UNIQUE("kit_id","session_id")
);
--> statement-breakpoint
CREATE TABLE "offer_experiment_kits" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" text NOT NULL,
	"name" text NOT NULL,
	"hero_copy" jsonb NOT NULL,
	"cta_copy" text NOT NULL,
	"audit_prompt_frame" text NOT NULL,
	"email_followup_template_id" text,
	"crm_tag" text NOT NULL,
	"success_metric" text NOT NULL,
	"status" "offer_experiment_status" DEFAULT 'draft' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "offer_experiment_kits_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "pain_points" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"session_id" text NOT NULL,
	"lead_id" uuid,
	"consent_log_id" uuid,
	"option_key" text NOT NULL,
	"free_text" text,
	"page_path" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "performance_deltas" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"project_id" uuid NOT NULL,
	"version_id" uuid,
	"source" "performance_delta_source" NOT NULL,
	"old_snapshot_url" text NOT NULL,
	"new_snapshot_url" text NOT NULL,
	"lighthouse_before" jsonb NOT NULL,
	"lighthouse_after" jsonb NOT NULL,
	"core_web_vitals_before" jsonb NOT NULL,
	"core_web_vitals_after" jsonb NOT NULL,
	"ux_micro_metrics_before" jsonb NOT NULL,
	"ux_micro_metrics_after" jsonb NOT NULL,
	"computed_deltas" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "phase_scope_budgets" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"phase" text NOT NULL,
	"max_days" integer NOT NULL,
	"must_ship" jsonb NOT NULL,
	"stretch" jsonb NOT NULL,
	"kill_criteria" jsonb NOT NULL,
	"owner" text NOT NULL,
	"status" "phase_scope_status" DEFAULT 'planned' NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "phase_scope_budgets_phase_unique" UNIQUE("phase")
);
--> statement-breakpoint
CREATE TABLE "project_versions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"project_id" uuid NOT NULL,
	"label" text NOT NULL,
	"snapshot_url" text NOT NULL,
	"repo_url" text,
	"deployment_hash" text,
	"version_kind" "project_version_kind" NOT NULL,
	"launched_at" timestamp with time zone,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"metrics" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "proof_delta_cards" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"project_id" uuid NOT NULL,
	"metric_key" text NOT NULL,
	"before_value" text NOT NULL,
	"after_value" text NOT NULL,
	"display_label" text NOT NULL,
	"display_format" text NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"is_public" boolean DEFAULT false NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "proof_delta_cards_project_metric" UNIQUE("project_id","metric_key")
);
--> statement-breakpoint
CREATE TABLE "revenue_models" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"lead_id" uuid,
	"audit_request_id" uuid,
	"assumptions" jsonb NOT NULL,
	"projected_monthly_lift_low" integer NOT NULL,
	"projected_monthly_lift_high" integer NOT NULL,
	"estimated_trial_increase_pct" numeric(7, 4),
	"estimated_mobile_conversion_lift_pct" numeric(7, 4),
	"confidence" numeric(5, 4) NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "saliency_maps" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"project_id" uuid NOT NULL,
	"version_id" uuid,
	"side" "comparator_side" NOT NULL,
	"device_mode" "device_mode" NOT NULL,
	"model_version" text NOT NULL,
	"map_url" text NOT NULL,
	"dominant_focus" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "session_annotations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"recording_id" text NOT NULL,
	"lead_id" uuid,
	"project_id" uuid NOT NULL,
	"timestamp_ms" integer NOT NULL,
	"label" text NOT NULL,
	"summary" text NOT NULL,
	"buying_intent_score" integer DEFAULT 0 NOT NULL,
	"source" "annotation_source" NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "similarity_matches" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"source_type" "similarity_source_type" NOT NULL,
	"source_id" uuid NOT NULL,
	"target_project_id" uuid NOT NULL,
	"distance" numeric(10, 8) NOT NULL,
	"reason" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "simulation_variants" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"lead_id" uuid,
	"audit_request_id" uuid,
	"prompt" text NOT NULL,
	"variant_kind" text NOT NULL,
	"generated_html_url" text NOT NULL,
	"assumptions" jsonb NOT NULL,
	"estimated_impact" jsonb NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"status" "generated_asset_status" DEFAULT 'queued' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "snapshot_health_checks" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"project_id" uuid NOT NULL,
	"side" "comparator_side" NOT NULL,
	"url" text NOT NULL,
	"deployment_hash" text,
	"http_status" integer,
	"frameable" boolean DEFAULT false NOT NULL,
	"bridge_version" text,
	"scroll_sync_ok" boolean DEFAULT false NOT NULL,
	"mobile_viewport_ok" boolean DEFAULT false NOT NULL,
	"integrity_report" jsonb NOT NULL,
	"checked_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "snapshot_onboarding_runs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"project_id" uuid,
	"client_name" text NOT NULL,
	"niche" "niche" NOT NULL,
	"old_url" text NOT NULL,
	"new_repo_url" text NOT NULL,
	"status" "snapshot_run_status" DEFAULT 'queued' NOT NULL,
	"steps" jsonb NOT NULL,
	"created_by_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"completed_at" timestamp with time zone
);
--> statement-breakpoint
ALTER TABLE "bookings" ADD COLUMN "hold_expires_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "audit_embeddings" ADD CONSTRAINT "audit_embeddings_audit_request_id_audit_requests_id_fk" FOREIGN KEY ("audit_request_id") REFERENCES "public"."audit_requests"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "beacon_events" ADD CONSTRAINT "beacon_events_beacon_site_id_beacon_sites_id_fk" FOREIGN KEY ("beacon_site_id") REFERENCES "public"."beacon_sites"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "beacon_events" ADD CONSTRAINT "beacon_events_beacon_session_id_beacon_sessions_id_fk" FOREIGN KEY ("beacon_session_id") REFERENCES "public"."beacon_sessions"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "beacon_events" ADD CONSTRAINT "beacon_events_consent_log_id_consent_log_id_fk" FOREIGN KEY ("consent_log_id") REFERENCES "public"."consent_log"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "beacon_reports" ADD CONSTRAINT "beacon_reports_beacon_site_id_beacon_sites_id_fk" FOREIGN KEY ("beacon_site_id") REFERENCES "public"."beacon_sites"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "beacon_sessions" ADD CONSTRAINT "beacon_sessions_beacon_site_id_beacon_sites_id_fk" FOREIGN KEY ("beacon_site_id") REFERENCES "public"."beacon_sites"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "beacon_sessions" ADD CONSTRAINT "beacon_sessions_consent_log_id_consent_log_id_fk" FOREIGN KEY ("consent_log_id") REFERENCES "public"."consent_log"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "beacon_sites" ADD CONSTRAINT "beacon_sites_lead_id_leads_id_fk" FOREIGN KEY ("lead_id") REFERENCES "public"."leads"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "beacon_sites" ADD CONSTRAINT "beacon_sites_audit_request_id_audit_requests_id_fk" FOREIGN KEY ("audit_request_id") REFERENCES "public"."audit_requests"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "byo_comparator_runs" ADD CONSTRAINT "byo_comparator_runs_audit_request_id_audit_requests_id_fk" FOREIGN KEY ("audit_request_id") REFERENCES "public"."audit_requests"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "click_targets" ADD CONSTRAINT "click_targets_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "consent_log" ADD CONSTRAINT "consent_log_lead_id_leads_id_fk" FOREIGN KEY ("lead_id") REFERENCES "public"."leads"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "heatmap_aggregates" ADD CONSTRAINT "heatmap_aggregates_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "heatmap_aggregates" ADD CONSTRAINT "heatmap_aggregates_version_id_project_versions_id_fk" FOREIGN KEY ("version_id") REFERENCES "public"."project_versions"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "highlight_moments" ADD CONSTRAINT "highlight_moments_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "highlight_moments" ADD CONSTRAINT "highlight_moments_version_id_project_versions_id_fk" FOREIGN KEY ("version_id") REFERENCES "public"."project_versions"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "intent_timeline_explanations" ADD CONSTRAINT "intent_timeline_explanations_lead_id_leads_id_fk" FOREIGN KEY ("lead_id") REFERENCES "public"."leads"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "interaction_events" ADD CONSTRAINT "interaction_events_consent_log_id_consent_log_id_fk" FOREIGN KEY ("consent_log_id") REFERENCES "public"."consent_log"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "interaction_events" ADD CONSTRAINT "interaction_events_lead_id_leads_id_fk" FOREIGN KEY ("lead_id") REFERENCES "public"."leads"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "interaction_events" ADD CONSTRAINT "interaction_events_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "interaction_events" ADD CONSTRAINT "interaction_events_version_id_project_versions_id_fk" FOREIGN KEY ("version_id") REFERENCES "public"."project_versions"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lead_belt_promotions" ADD CONSTRAINT "lead_belt_promotions_lead_id_leads_id_fk" FOREIGN KEY ("lead_id") REFERENCES "public"."leads"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lead_enrichment_runs" ADD CONSTRAINT "lead_enrichment_runs_lead_id_leads_id_fk" FOREIGN KEY ("lead_id") REFERENCES "public"."leads"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lead_intelligence" ADD CONSTRAINT "lead_intelligence_lead_id_leads_id_fk" FOREIGN KEY ("lead_id") REFERENCES "public"."leads"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "offer_experiment_assignments" ADD CONSTRAINT "offer_experiment_assignments_kit_id_offer_experiment_kits_id_fk" FOREIGN KEY ("kit_id") REFERENCES "public"."offer_experiment_kits"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "offer_experiment_assignments" ADD CONSTRAINT "offer_experiment_assignments_lead_id_leads_id_fk" FOREIGN KEY ("lead_id") REFERENCES "public"."leads"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "offer_experiment_assignments" ADD CONSTRAINT "offer_experiment_assignments_consent_log_id_consent_log_id_fk" FOREIGN KEY ("consent_log_id") REFERENCES "public"."consent_log"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pain_points" ADD CONSTRAINT "pain_points_lead_id_leads_id_fk" FOREIGN KEY ("lead_id") REFERENCES "public"."leads"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pain_points" ADD CONSTRAINT "pain_points_consent_log_id_consent_log_id_fk" FOREIGN KEY ("consent_log_id") REFERENCES "public"."consent_log"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "performance_deltas" ADD CONSTRAINT "performance_deltas_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "performance_deltas" ADD CONSTRAINT "performance_deltas_version_id_project_versions_id_fk" FOREIGN KEY ("version_id") REFERENCES "public"."project_versions"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "project_versions" ADD CONSTRAINT "project_versions_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "proof_delta_cards" ADD CONSTRAINT "proof_delta_cards_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "revenue_models" ADD CONSTRAINT "revenue_models_lead_id_leads_id_fk" FOREIGN KEY ("lead_id") REFERENCES "public"."leads"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "revenue_models" ADD CONSTRAINT "revenue_models_audit_request_id_audit_requests_id_fk" FOREIGN KEY ("audit_request_id") REFERENCES "public"."audit_requests"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "saliency_maps" ADD CONSTRAINT "saliency_maps_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "saliency_maps" ADD CONSTRAINT "saliency_maps_version_id_project_versions_id_fk" FOREIGN KEY ("version_id") REFERENCES "public"."project_versions"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "session_annotations" ADD CONSTRAINT "session_annotations_lead_id_leads_id_fk" FOREIGN KEY ("lead_id") REFERENCES "public"."leads"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "session_annotations" ADD CONSTRAINT "session_annotations_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "similarity_matches" ADD CONSTRAINT "similarity_matches_target_project_id_projects_id_fk" FOREIGN KEY ("target_project_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "simulation_variants" ADD CONSTRAINT "simulation_variants_lead_id_leads_id_fk" FOREIGN KEY ("lead_id") REFERENCES "public"."leads"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "simulation_variants" ADD CONSTRAINT "simulation_variants_audit_request_id_audit_requests_id_fk" FOREIGN KEY ("audit_request_id") REFERENCES "public"."audit_requests"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "snapshot_health_checks" ADD CONSTRAINT "snapshot_health_checks_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "snapshot_onboarding_runs" ADD CONSTRAINT "snapshot_onboarding_runs_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "snapshot_onboarding_runs" ADD CONSTRAINT "snapshot_onboarding_runs_created_by_id_users_id_fk" FOREIGN KEY ("created_by_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "idx_audit_embeddings_audit" ON "audit_embeddings" USING btree ("audit_request_id");--> statement-breakpoint
CREATE INDEX "idx_beacon_events_site" ON "beacon_events" USING btree ("beacon_site_id","created_at");--> statement-breakpoint
CREATE INDEX "idx_beacon_events_session" ON "beacon_events" USING btree ("session_id","created_at");--> statement-breakpoint
CREATE INDEX "idx_beacon_sites_lead" ON "beacon_sites" USING btree ("lead_id","created_at");--> statement-breakpoint
CREATE INDEX "idx_byo_runs_audit" ON "byo_comparator_runs" USING btree ("audit_request_id","created_at");--> statement-breakpoint
CREATE INDEX "idx_byo_runs_expiry" ON "byo_comparator_runs" USING btree ("status","expires_at");--> statement-breakpoint
CREATE INDEX "idx_consent_session" ON "consent_log" USING btree ("session_id");--> statement-breakpoint
CREATE INDEX "idx_consent_lead" ON "consent_log" USING btree ("lead_id");--> statement-breakpoint
CREATE INDEX "idx_consent_email_hash" ON "consent_log" USING btree ("email_hash");--> statement-breakpoint
CREATE INDEX "idx_dojo_pulse_entity" ON "dojo_pulse_scores" USING btree ("entity_type","entity_id","created_at");--> statement-breakpoint
CREATE INDEX "idx_highlight_public" ON "highlight_moments" USING btree ("project_id","is_public","sort_order");--> statement-breakpoint
CREATE INDEX "idx_intent_timeline_lead" ON "intent_timeline_explanations" USING btree ("lead_id","generated_at");--> statement-breakpoint
CREATE INDEX "idx_interaction_session" ON "interaction_events" USING btree ("session_id","created_at");--> statement-breakpoint
CREATE INDEX "idx_interaction_lead" ON "interaction_events" USING btree ("lead_id","created_at");--> statement-breakpoint
CREATE INDEX "idx_interaction_project" ON "interaction_events" USING btree ("project_id","created_at");--> statement-breakpoint
CREATE INDEX "idx_lead_belt_promotions_lead" ON "lead_belt_promotions" USING btree ("lead_id","created_at");--> statement-breakpoint
CREATE INDEX "idx_lead_enrichment_lead" ON "lead_enrichment_runs" USING btree ("lead_id","created_at");--> statement-breakpoint
CREATE INDEX "idx_offer_assignments_lead" ON "offer_experiment_assignments" USING btree ("lead_id","assigned_at");--> statement-breakpoint
CREATE INDEX "idx_offer_kits_status" ON "offer_experiment_kits" USING btree ("status");--> statement-breakpoint
CREATE INDEX "idx_pain_points_session" ON "pain_points" USING btree ("session_id","created_at");--> statement-breakpoint
CREATE INDEX "idx_pain_points_lead" ON "pain_points" USING btree ("lead_id","created_at");--> statement-breakpoint
CREATE INDEX "idx_perf_deltas_project" ON "performance_deltas" USING btree ("project_id","created_at");--> statement-breakpoint
CREATE INDEX "idx_perf_deltas_source" ON "performance_deltas" USING btree ("source","created_at");--> statement-breakpoint
CREATE INDEX "idx_phase_scope_status" ON "phase_scope_budgets" USING btree ("status");--> statement-breakpoint
CREATE INDEX "idx_project_versions_project" ON "project_versions" USING btree ("project_id","sort_order");--> statement-breakpoint
CREATE INDEX "idx_project_versions_kind" ON "project_versions" USING btree ("version_kind");--> statement-breakpoint
CREATE INDEX "idx_proof_delta_public" ON "proof_delta_cards" USING btree ("project_id","is_public","sort_order");--> statement-breakpoint
CREATE INDEX "idx_revenue_models_lead" ON "revenue_models" USING btree ("lead_id","created_at");--> statement-breakpoint
CREATE INDEX "idx_revenue_models_audit" ON "revenue_models" USING btree ("audit_request_id","created_at");--> statement-breakpoint
CREATE INDEX "idx_saliency_project" ON "saliency_maps" USING btree ("project_id","created_at");--> statement-breakpoint
CREATE INDEX "idx_session_annotations_recording" ON "session_annotations" USING btree ("recording_id","timestamp_ms");--> statement-breakpoint
CREATE INDEX "idx_session_annotations_lead" ON "session_annotations" USING btree ("lead_id");--> statement-breakpoint
CREATE INDEX "idx_similarity_source" ON "similarity_matches" USING btree ("source_type","source_id","distance");--> statement-breakpoint
CREATE INDEX "idx_sim_variants_lead" ON "simulation_variants" USING btree ("lead_id","created_at");--> statement-breakpoint
CREATE INDEX "idx_sim_variants_audit" ON "simulation_variants" USING btree ("audit_request_id","created_at");--> statement-breakpoint
CREATE INDEX "idx_snapshot_health_project" ON "snapshot_health_checks" USING btree ("project_id","checked_at");--> statement-breakpoint
CREATE INDEX "idx_snapshot_onboarding_project" ON "snapshot_onboarding_runs" USING btree ("project_id","created_at");--> statement-breakpoint

CREATE INDEX IF NOT EXISTS "idx_audit_embeddings_hnsw"
  ON "audit_embeddings"
  USING hnsw ("embedding" vector_cosine_ops);--> statement-breakpoint

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_available_extensions WHERE name = 'pg_partman') THEN
    CREATE EXTENSION IF NOT EXISTS pg_partman;
  ELSE
    RAISE NOTICE 'pg_partman not available — skipping CIE partition setup.';
  END IF;
END$$;--> statement-breakpoint

DO $$
DECLARE
  _has_partman boolean;
BEGIN
  SELECT EXISTS (SELECT 1 FROM pg_extension WHERE extname = 'pg_partman') INTO _has_partman;
  IF NOT _has_partman THEN
    RAISE NOTICE 'pg_partman not installed — skipping CIE partition setup.';
    RETURN;
  END IF;

  PERFORM create_parent(
    p_parent_table := 'public.interaction_events',
    p_control      := 'created_at',
    p_type         := 'range',
    p_interval     := '1 month',
    p_premake      := 12
  );

  PERFORM create_parent(
    p_parent_table := 'public.beacon_events',
    p_control      := 'created_at',
    p_type         := 'range',
    p_interval     := '1 month',
    p_premake      := 12
  );

  PERFORM create_parent(
    p_parent_table := 'public.offer_experiment_assignments',
    p_control      := 'assigned_at',
    p_type         := 'range',
    p_interval     := '1 month',
    p_premake      := 12
  );

EXCEPTION WHEN OTHERS THEN
  RAISE NOTICE 'CIE pg_partman setup failed: %. Investigate before relying on partition-aware queries.', SQLERRM;
END$$;
