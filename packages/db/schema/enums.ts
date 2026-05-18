// Shared pgEnums — referenced by multiple schema files.
// Keep this list short and use it only for closed sets of values that must
// match across collections (Payload + raw Drizzle queries).

import { pgEnum } from "drizzle-orm/pg-core";

export const niche = pgEnum("niche", [
  "bjj",
  "mma",
  "muay_thai",
  "krav_maga",
  "karate",
  "taekwondo",
  "kickboxing",
  "mixed",
  "judo",
  "wrestling",
]);

export const userRole = pgEnum("user_role", ["admin", "editor", "lead-viewer"]);

export const bookingStatus = pgEnum("booking_status", [
  "holding",
  "pending",
  "confirmed",
  "cancelled",
  "no_show",
]);

export const bookingEventKind = pgEnum("booking_event_kind", [
  "created",
  "hold_created",
  "hold_expired",
  "confirmed",
  "cancelled",
  "rescheduled",
  "no_show",
]);

export const eventTypeKind = pgEnum("event_type_kind", ["one_on_one", "group", "recurring_series"]);

export const availabilityOverrideKind = pgEnum("availability_override_kind", ["open", "closed"]);

export const leadStatus = pgEnum("lead_status", [
  "new",
  "contacted",
  "qualified",
  "proposal",
  "won",
  "lost",
  "archived",
]);

export const dealStatus = pgEnum("deal_status", ["open", "won", "lost"]);

export const taskStatus = pgEnum("task_status", ["open", "in_progress", "done", "cancelled"]);

export const activityType = pgEnum("activity_type", [
  "page_view",
  "comparator_drag",
  "audit_started",
  "audit_completed",
  "booking_abandoned",
  "email_sent",
  "email_opened",
  "email_clicked",
  "email_replied",
  "form_submit",
  "call_booked",
  "sms_sent",
  "note_added",
  "status_changed",
  "deal_stage_changed",
  "score_recalculated",
  "lead_belt_promoted",
  "lead_intelligence_refreshed",
  "sequence_step",
  "session_annotation_added",
]);

export const auditStatus = pgEnum("audit_status", ["queued", "running", "succeeded", "failed"]);

export const messageDirection = pgEnum("message_direction", ["inbound", "outbound"]);

export const chatMessageRole = pgEnum("chat_message_role", ["system", "user", "assistant", "tool"]);

export const chatInputModality = pgEnum("chat_input_modality", ["text", "voice"]);

export const performanceDeltaSource = pgEnum("performance_delta_source", [
  "deploy",
  "nightly",
  "manual",
]);

export const comparatorSide = pgEnum("comparator_side", ["old", "new", "live"]);

export const deviceMode = pgEnum("device_mode", ["desktop", "tablet", "mobile"]);

export const annotationSource = pgEnum("annotation_source", ["ai", "manual"]);

export const projectVersionKind = pgEnum("project_version_kind", [
  "old",
  "iteration",
  "new",
  "live",
]);

export const scoreEntityType = pgEnum("score_entity_type", ["audit", "project", "beacon"]);

export const similaritySourceType = pgEnum("similarity_source_type", ["audit", "lead", "project"]);

export const generatedAssetStatus = pgEnum("generated_asset_status", [
  "queued",
  "running",
  "ready",
  "failed",
  "expired",
]);

export const leadEnrichmentTrigger = pgEnum("lead_enrichment_trigger", [
  "created",
  "nightly",
  "pre_call",
  "manual",
]);

export const leadEnrichmentStatus = pgEnum("lead_enrichment_status", [
  "queued",
  "running",
  "succeeded",
  "failed",
]);

export const offerExperimentStatus = pgEnum("offer_experiment_status", [
  "draft",
  "active",
  "paused",
  "archived",
]);

export const snapshotRunStatus = pgEnum("snapshot_run_status", [
  "queued",
  "running",
  "succeeded",
  "failed",
]);

export const phaseScopeStatus = pgEnum("phase_scope_status", [
  "planned",
  "active",
  "shipped",
  "deferred",
  "killed",
]);

export const priceType = pgEnum("price_type", ["one_time", "recurring"]);

export const priceInterval = pgEnum("price_interval", ["day", "week", "month", "year"]);

export const paymentStatus = pgEnum("payment_status", [
  "pending",
  "succeeded",
  "failed",
  "refunded",
]);

export const subscriptionStatus = pgEnum("subscription_status", [
  "trialing",
  "active",
  "past_due",
  "cancelled",
  "unpaid",
]);

export const sequenceNodeKind = pgEnum("sequence_node_kind", [
  "trigger",
  "wait",
  "condition",
  "action",
  "branch",
]);

export const sequenceRunStatus = pgEnum("sequence_run_status", [
  "running",
  "paused",
  "completed",
  "errored",
]);

export const nextBestActionKind = pgEnum("next_best_action_kind", [
  "send_email",
  "send_sms",
  "enroll_in_sequence",
  "book_call",
  "send_audit_link",
  "wait",
  "mark_lost",
]);

export const nextBestActionFeedbackDecision = pgEnum("next_best_action_feedback_decision", [
  "do_it",
  "edit_first",
  "dismiss",
]);
