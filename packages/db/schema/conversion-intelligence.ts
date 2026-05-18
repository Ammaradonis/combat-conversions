// Conversion Intelligence Expansion tables (PLAN.md §2.12).
//
// These tables are intentionally centralized so Phase 5-10 features share one
// data model instead of creating parallel analytics, CRM, and proof silos.

import {
  boolean,
  index,
  integer,
  jsonb,
  numeric,
  pgTable,
  text,
  timestamp,
  unique,
  uuid,
  vector,
} from "drizzle-orm/pg-core";

import { auditRequests } from "./audit";
import { leads } from "./crm";
import {
  annotationSource,
  comparatorSide,
  deviceMode,
  generatedAssetStatus,
  leadEnrichmentStatus,
  leadEnrichmentTrigger,
  niche,
  offerExperimentStatus,
  performanceDeltaSource,
  phaseScopeStatus,
  projectVersionKind,
  scoreEntityType,
  similaritySourceType,
  snapshotRunStatus,
} from "./enums";
import { projects } from "./projects";
import { users } from "./users";

const createdAt = () => timestamp("created_at", { withTimezone: true }).notNull().defaultNow();
const updatedAt = () => timestamp("updated_at", { withTimezone: true }).notNull().defaultNow();

export const consentLogs = pgTable(
  "consent_log",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    sessionId: text("session_id"),
    leadId: uuid("lead_id").references(() => leads.id, { onDelete: "set null" }),
    emailHash: text("email_hash"),
    purpose: text("purpose").notNull(),
    granted: boolean("granted").notNull(),
    policyVersion: text("policy_version").notNull(),
    metadata: jsonb("metadata"),
    createdAt: createdAt(),
  },
  (t) => ({
    sessionIdx: index("idx_consent_session").on(t.sessionId),
    leadIdx: index("idx_consent_lead").on(t.leadId),
    emailHashIdx: index("idx_consent_email_hash").on(t.emailHash),
  }),
);

export const projectVersions = pgTable(
  "project_versions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    projectId: uuid("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    label: text("label").notNull(),
    snapshotUrl: text("snapshot_url").notNull(),
    repoUrl: text("repo_url"),
    deploymentHash: text("deployment_hash"),
    versionKind: projectVersionKind("version_kind").notNull(),
    launchedAt: timestamp("launched_at", { withTimezone: true }),
    sortOrder: integer("sort_order").notNull().default(0),
    metrics: jsonb("metrics"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => ({
    projectIdx: index("idx_project_versions_project").on(t.projectId, t.sortOrder),
    kindIdx: index("idx_project_versions_kind").on(t.versionKind),
  }),
);

export const performanceDeltas = pgTable(
  "performance_deltas",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    projectId: uuid("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    versionId: uuid("version_id").references(() => projectVersions.id, { onDelete: "set null" }),
    source: performanceDeltaSource("source").notNull(),
    oldSnapshotUrl: text("old_snapshot_url").notNull(),
    newSnapshotUrl: text("new_snapshot_url").notNull(),
    lighthouseBefore: jsonb("lighthouse_before").notNull(),
    lighthouseAfter: jsonb("lighthouse_after").notNull(),
    coreWebVitalsBefore: jsonb("core_web_vitals_before").notNull(),
    coreWebVitalsAfter: jsonb("core_web_vitals_after").notNull(),
    uxMicroMetricsBefore: jsonb("ux_micro_metrics_before").notNull(),
    uxMicroMetricsAfter: jsonb("ux_micro_metrics_after").notNull(),
    computedDeltas: jsonb("computed_deltas").notNull(),
    createdAt: createdAt(),
  },
  (t) => ({
    projectIdx: index("idx_perf_deltas_project").on(t.projectId, t.createdAt),
    sourceIdx: index("idx_perf_deltas_source").on(t.source, t.createdAt),
  }),
);

export const proofDeltaCards = pgTable(
  "proof_delta_cards",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    projectId: uuid("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    metricKey: text("metric_key").notNull(),
    beforeValue: text("before_value").notNull(),
    afterValue: text("after_value").notNull(),
    displayLabel: text("display_label").notNull(),
    displayFormat: text("display_format").notNull(),
    sortOrder: integer("sort_order").notNull().default(0),
    isPublic: boolean("is_public").notNull().default(false),
    updatedAt: updatedAt(),
  },
  (t) => ({
    projectMetricUnique: unique("proof_delta_cards_project_metric").on(t.projectId, t.metricKey),
    publicIdx: index("idx_proof_delta_public").on(t.projectId, t.isPublic, t.sortOrder),
  }),
);

export const interactionEvents = pgTable(
  "interaction_events",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    sessionId: text("session_id").notNull(),
    consentLogId: uuid("consent_log_id").references(() => consentLogs.id, {
      onDelete: "set null",
    }),
    leadId: uuid("lead_id").references(() => leads.id, { onDelete: "set null" }),
    projectId: uuid("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    versionId: uuid("version_id").references(() => projectVersions.id, { onDelete: "set null" }),
    side: comparatorSide("side").notNull(),
    eventType: text("event_type").notNull(),
    x: integer("x"),
    y: integer("y"),
    scrollRatio: numeric("scroll_ratio", { precision: 6, scale: 5 }),
    dividerRatio: numeric("divider_ratio", { precision: 6, scale: 5 }),
    viewport: jsonb("viewport").notNull(),
    data: jsonb("data"),
    createdAt: createdAt(),
  },
  (t) => ({
    sessionIdx: index("idx_interaction_session").on(t.sessionId, t.createdAt),
    leadIdx: index("idx_interaction_lead").on(t.leadId, t.createdAt),
    projectIdx: index("idx_interaction_project").on(t.projectId, t.createdAt),
  }),
);

export const heatmapAggregates = pgTable(
  "heatmap_aggregates",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    projectId: uuid("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    versionId: uuid("version_id").references(() => projectVersions.id, { onDelete: "set null" }),
    side: comparatorSide("side").notNull(),
    deviceMode: deviceMode("device_mode").notNull(),
    zoneKey: text("zone_key").notNull(),
    clickCount: integer("click_count").notNull().default(0),
    deadClickCount: integer("dead_click_count").notNull().default(0),
    rageClickCount: integer("rage_click_count").notNull().default(0),
    hoverMs: integer("hover_ms").notNull().default(0),
    dwellMs: integer("dwell_ms").notNull().default(0),
    scrollDepthP50: numeric("scroll_depth_p50", { precision: 6, scale: 5 }),
    scrollDepthP90: numeric("scroll_depth_p90", { precision: 6, scale: 5 }),
    updatedAt: updatedAt(),
  },
  (t) => ({
    zoneUnique: unique("heatmap_aggregates_zone").on(
      t.projectId,
      t.versionId,
      t.side,
      t.deviceMode,
      t.zoneKey,
    ),
  }),
);

export const clickTargets = pgTable(
  "click_targets",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    projectId: uuid("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    side: comparatorSide("side").notNull(),
    selectorHash: text("selector_hash").notNull(),
    label: text("label"),
    role: text("role"),
    x: integer("x").notNull(),
    y: integer("y").notNull(),
    width: integer("width").notNull(),
    height: integer("height").notNull(),
    ctaKind: text("cta_kind"),
    lastSeenAt: timestamp("last_seen_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    selectorUnique: unique("click_targets_project_selector").on(
      t.projectId,
      t.side,
      t.selectorHash,
    ),
  }),
);

export const comparatorAnnotations = pgTable(
  "comparator_annotations",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    projectId: uuid("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    side: comparatorSide("side").notNull(),
    x: numeric("x", { precision: 6, scale: 5 }).notNull(),
    y: numeric("y", { precision: 6, scale: 5 }).notNull(),
    scrollRatio: numeric("scroll_ratio", { precision: 6, scale: 5 }).notNull().default("0"),
    deviceMode: deviceMode("device_mode").notNull().default("desktop"),
    text: text("text").notNull(),
    source: annotationSource("source").notNull().default("manual"),
    createdById: uuid("created_by_id").references(() => users.id, { onDelete: "set null" }),
    isPublic: boolean("is_public").notNull().default(false),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => ({
    renderIdx: index("idx_comparator_annotations_render").on(
      t.projectId,
      t.isPublic,
      t.side,
      t.deviceMode,
    ),
  }),
);

export const comparatorRecordings = pgTable(
  "comparator_recordings",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    projectId: uuid("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    leadId: uuid("lead_id").references(() => leads.id, { onDelete: "set null" }),
    consentLogId: uuid("consent_log_id").references(() => consentLogs.id, { onDelete: "set null" }),
    sessionId: text("session_id").notNull(),
    recordingId: text("recording_id").notNull(),
    storageKey: text("storage_key").notNull(),
    chunkCount: integer("chunk_count").notNull().default(0),
    durationMs: integer("duration_ms").notNull().default(0),
    hmacSha256: text("hmac_sha256"),
    events: jsonb("events"),
    pinned: boolean("pinned").notNull().default(false),
    createdAt: createdAt(),
    expiresAt: timestamp("expires_at", { withTimezone: true }),
  },
  (t) => ({
    recordingUnique: unique("comparator_recordings_recording_id").on(t.recordingId),
    projectIdx: index("idx_comparator_recordings_project").on(t.projectId, t.createdAt),
    sessionIdx: index("idx_comparator_recordings_session").on(t.sessionId, t.createdAt),
    leadIdx: index("idx_comparator_recordings_lead").on(t.leadId, t.createdAt),
  }),
);

export const sessionAnnotations = pgTable(
  "session_annotations",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    recordingId: text("recording_id").notNull(),
    leadId: uuid("lead_id").references(() => leads.id, { onDelete: "set null" }),
    projectId: uuid("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    timestampMs: integer("timestamp_ms").notNull(),
    label: text("label").notNull(),
    summary: text("summary").notNull(),
    buyingIntentScore: integer("buying_intent_score").notNull().default(0),
    source: annotationSource("source").notNull(),
    createdAt: createdAt(),
  },
  (t) => ({
    recordingIdx: index("idx_session_annotations_recording").on(t.recordingId, t.timestampMs),
    leadIdx: index("idx_session_annotations_lead").on(t.leadId),
  }),
);

export const saliencyMaps = pgTable(
  "saliency_maps",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    projectId: uuid("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    versionId: uuid("version_id").references(() => projectVersions.id, { onDelete: "set null" }),
    side: comparatorSide("side").notNull(),
    deviceMode: deviceMode("device_mode").notNull(),
    modelVersion: text("model_version").notNull(),
    mapUrl: text("map_url").notNull(),
    dominantFocus: jsonb("dominant_focus").notNull(),
    createdAt: createdAt(),
  },
  (t) => ({
    projectIdx: index("idx_saliency_project").on(t.projectId, t.createdAt),
  }),
);

export const highlightMoments = pgTable(
  "highlight_moments",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    projectId: uuid("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    versionId: uuid("version_id").references(() => projectVersions.id, { onDelete: "set null" }),
    label: text("label").notNull(),
    description: text("description"),
    scrollRatio: numeric("scroll_ratio", { precision: 6, scale: 5 }),
    dividerRatio: numeric("divider_ratio", { precision: 6, scale: 5 }),
    deviceMode: deviceMode("device_mode").notNull().default("desktop"),
    durationMs: integer("duration_ms").notNull().default(0),
    sortOrder: integer("sort_order").notNull().default(0),
    isPublic: boolean("is_public").notNull().default(false),
    createdAt: createdAt(),
  },
  (t) => ({
    publicIdx: index("idx_highlight_public").on(t.projectId, t.isPublic, t.sortOrder),
  }),
);

export const auditEmbeddings = pgTable(
  "audit_embeddings",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    auditRequestId: uuid("audit_request_id")
      .notNull()
      .references(() => auditRequests.id, { onDelete: "cascade" }),
    chunk: text("chunk").notNull(),
    embedding: vector("embedding", { dimensions: 1536 }).notNull(),
    featureSummary: jsonb("feature_summary"),
    createdAt: createdAt(),
  },
  (t) => ({
    auditIdx: index("idx_audit_embeddings_audit").on(t.auditRequestId),
  }),
);

export const academyBenchmarks = pgTable(
  "academy_benchmarks",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    niche: niche("niche").notNull(),
    city: text("city"),
    region: text("region"),
    sampleSize: integer("sample_size").notNull(),
    metricKey: text("metric_key").notNull(),
    p10: numeric("p10"),
    p25: numeric("p25"),
    p50: numeric("p50"),
    p75: numeric("p75"),
    p90: numeric("p90"),
    topPerformerValue: numeric("top_performer_value"),
    updatedAt: updatedAt(),
  },
  (t) => ({
    metricUnique: unique("academy_benchmarks_metric").on(t.niche, t.city, t.region, t.metricKey),
  }),
);

export const dojoPulseScores = pgTable(
  "dojo_pulse_scores",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    entityType: scoreEntityType("entity_type").notNull(),
    entityId: uuid("entity_id").notNull(),
    score: integer("score").notNull(),
    inputs: jsonb("inputs").notNull(),
    componentScores: jsonb("component_scores").notNull(),
    confidence: numeric("confidence", { precision: 5, scale: 4 }).notNull(),
    createdAt: createdAt(),
  },
  (t) => ({
    entityIdx: index("idx_dojo_pulse_entity").on(t.entityType, t.entityId, t.createdAt),
  }),
);

export const similarityMatches = pgTable(
  "similarity_matches",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    sourceType: similaritySourceType("source_type").notNull(),
    sourceId: uuid("source_id").notNull(),
    targetProjectId: uuid("target_project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    distance: numeric("distance", { precision: 10, scale: 8 }).notNull(),
    reason: jsonb("reason").notNull(),
    createdAt: createdAt(),
  },
  (t) => ({
    sourceIdx: index("idx_similarity_source").on(t.sourceType, t.sourceId, t.distance),
  }),
);

export const revenueModels = pgTable(
  "revenue_models",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    leadId: uuid("lead_id").references(() => leads.id, { onDelete: "set null" }),
    auditRequestId: uuid("audit_request_id").references(() => auditRequests.id, {
      onDelete: "set null",
    }),
    assumptions: jsonb("assumptions").notNull(),
    projectedMonthlyLiftLow: integer("projected_monthly_lift_low").notNull(),
    projectedMonthlyLiftHigh: integer("projected_monthly_lift_high").notNull(),
    estimatedTrialIncreasePct: numeric("estimated_trial_increase_pct", {
      precision: 7,
      scale: 4,
    }),
    estimatedMobileConversionLiftPct: numeric("estimated_mobile_conversion_lift_pct", {
      precision: 7,
      scale: 4,
    }),
    confidence: numeric("confidence", { precision: 5, scale: 4 }).notNull(),
    createdAt: createdAt(),
  },
  (t) => ({
    leadIdx: index("idx_revenue_models_lead").on(t.leadId, t.createdAt),
    auditIdx: index("idx_revenue_models_audit").on(t.auditRequestId, t.createdAt),
  }),
);

export const conversionCoefficients = pgTable(
  "conversion_coefficients",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    metricKey: text("metric_key").notNull(),
    niche: niche("niche"),
    source: text("source").notNull(),
    coefficient: numeric("coefficient", { precision: 10, scale: 6 }).notNull(),
    minValue: numeric("min_value"),
    maxValue: numeric("max_value"),
    confidence: numeric("confidence", { precision: 5, scale: 4 }).notNull(),
    updatedAt: updatedAt(),
  },
  (t) => ({
    metricUnique: unique("conversion_coefficients_metric").on(t.metricKey, t.niche, t.source),
  }),
);

export const byoComparatorRuns = pgTable(
  "byo_comparator_runs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    auditRequestId: uuid("audit_request_id")
      .notNull()
      .references(() => auditRequests.id, { onDelete: "cascade" }),
    oldSnapshotUrl: text("old_snapshot_url").notNull(),
    generatedSnapshotUrl: text("generated_snapshot_url").notNull(),
    cloudflareProjectIds: jsonb("cloudflare_project_ids").notNull(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    status: generatedAssetStatus("status").notNull().default("queued"),
    createdAt: createdAt(),
  },
  (t) => ({
    auditIdx: index("idx_byo_runs_audit").on(t.auditRequestId, t.createdAt),
    expiryIdx: index("idx_byo_runs_expiry").on(t.status, t.expiresAt),
  }),
);

export const simulationVariants = pgTable(
  "simulation_variants",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    leadId: uuid("lead_id").references(() => leads.id, { onDelete: "set null" }),
    auditRequestId: uuid("audit_request_id").references(() => auditRequests.id, {
      onDelete: "set null",
    }),
    prompt: text("prompt").notNull(),
    variantKind: text("variant_kind").notNull(),
    generatedHtmlUrl: text("generated_html_url").notNull(),
    assumptions: jsonb("assumptions").notNull(),
    estimatedImpact: jsonb("estimated_impact").notNull(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    status: generatedAssetStatus("status").notNull().default("queued"),
    createdAt: createdAt(),
  },
  (t) => ({
    leadIdx: index("idx_sim_variants_lead").on(t.leadId, t.createdAt),
    auditIdx: index("idx_sim_variants_audit").on(t.auditRequestId, t.createdAt),
  }),
);

export const beaconSites = pgTable(
  "beacon_sites",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    leadId: uuid("lead_id").references(() => leads.id, { onDelete: "set null" }),
    auditRequestId: uuid("audit_request_id").references(() => auditRequests.id, {
      onDelete: "set null",
    }),
    siteUrl: text("site_url").notNull(),
    installTokenHash: text("install_token_hash").notNull(),
    status: generatedAssetStatus("status").notNull().default("queued"),
    startsAt: timestamp("starts_at", { withTimezone: true }).notNull().defaultNow(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    createdAt: createdAt(),
  },
  (t) => ({
    tokenUnique: unique("beacon_sites_token_hash").on(t.installTokenHash),
    leadIdx: index("idx_beacon_sites_lead").on(t.leadId, t.createdAt),
  }),
);

export const beaconSessions = pgTable(
  "beacon_sessions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    beaconSiteId: uuid("beacon_site_id")
      .notNull()
      .references(() => beaconSites.id, { onDelete: "cascade" }),
    consentLogId: uuid("consent_log_id").references(() => consentLogs.id, {
      onDelete: "set null",
    }),
    sessionId: text("session_id").notNull(),
    userAgentHash: text("user_agent_hash"),
    referrer: text("referrer"),
    landingPath: text("landing_path"),
    firstSeenAt: timestamp("first_seen_at", { withTimezone: true }).notNull().defaultNow(),
    lastSeenAt: timestamp("last_seen_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    sessionUnique: unique("beacon_sessions_site_session").on(t.beaconSiteId, t.sessionId),
  }),
);

export const beaconEvents = pgTable(
  "beacon_events",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    beaconSiteId: uuid("beacon_site_id")
      .notNull()
      .references(() => beaconSites.id, { onDelete: "cascade" }),
    beaconSessionId: uuid("beacon_session_id").references(() => beaconSessions.id, {
      onDelete: "set null",
    }),
    consentLogId: uuid("consent_log_id").references(() => consentLogs.id, {
      onDelete: "set null",
    }),
    sessionId: text("session_id").notNull(),
    eventName: text("event_name").notNull(),
    pagePath: text("page_path"),
    data: jsonb("data"),
    createdAt: createdAt(),
  },
  (t) => ({
    siteIdx: index("idx_beacon_events_site").on(t.beaconSiteId, t.createdAt),
    sessionIdx: index("idx_beacon_events_session").on(t.sessionId, t.createdAt),
  }),
);

export const beaconReports = pgTable(
  "beacon_reports",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    beaconSiteId: uuid("beacon_site_id")
      .notNull()
      .references(() => beaconSites.id, { onDelete: "cascade" }),
    reportDate: timestamp("report_date", { withTimezone: true }).notNull(),
    summary: jsonb("summary").notNull(),
    recommendations: jsonb("recommendations").notNull(),
    createdAt: createdAt(),
  },
  (t) => ({
    siteDateUnique: unique("beacon_reports_site_date").on(t.beaconSiteId, t.reportDate),
  }),
);

export const leadIntelligence = pgTable(
  "lead_intelligence",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    leadId: uuid("lead_id")
      .notNull()
      .references(() => leads.id, { onDelete: "cascade" }),
    techStack: jsonb("tech_stack").notNull(),
    sophisticationLevel: text("sophistication_level").notNull(),
    painPoints: jsonb("pain_points").notNull(),
    likelyBudgetRange: text("likely_budget_range"),
    urgencyScore: integer("urgency_score").notNull().default(0),
    objectionPredictions: jsonb("objection_predictions").notNull(),
    proposalScaffold: jsonb("proposal_scaffold").notNull(),
    refreshedAt: timestamp("refreshed_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    leadUnique: unique("lead_intelligence_lead").on(t.leadId),
  }),
);

export const leadEnrichmentRuns = pgTable(
  "lead_enrichment_runs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    leadId: uuid("lead_id")
      .notNull()
      .references(() => leads.id, { onDelete: "cascade" }),
    trigger: leadEnrichmentTrigger("trigger").notNull(),
    status: leadEnrichmentStatus("status").notNull().default("queued"),
    costCents: integer("cost_cents").notNull().default(0),
    findings: jsonb("findings"),
    createdAt: createdAt(),
  },
  (t) => ({
    leadIdx: index("idx_lead_enrichment_lead").on(t.leadId, t.createdAt),
  }),
);

export const leadBeltPromotions = pgTable(
  "lead_belt_promotions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    leadId: uuid("lead_id")
      .notNull()
      .references(() => leads.id, { onDelete: "cascade" }),
    fromBelt: text("from_belt").notNull(),
    toBelt: text("to_belt").notNull(),
    reason: text("reason").notNull(),
    scoreBefore: integer("score_before").notNull(),
    scoreAfter: integer("score_after").notNull(),
    createdAt: createdAt(),
  },
  (t) => ({
    leadIdx: index("idx_lead_belt_promotions_lead").on(t.leadId, t.createdAt),
  }),
);

export const intentTimelineExplanations = pgTable(
  "intent_timeline_explanations",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    leadId: uuid("lead_id")
      .notNull()
      .references(() => leads.id, { onDelete: "cascade" }),
    score: integer("score").notNull(),
    whyHot: jsonb("why_hot").notNull(),
    topSignals: jsonb("top_signals").notNull(),
    generatedAt: timestamp("generated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    leadIdx: index("idx_intent_timeline_lead").on(t.leadId, t.generatedAt),
  }),
);

export const painPoints = pgTable(
  "pain_points",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    sessionId: text("session_id").notNull(),
    leadId: uuid("lead_id").references(() => leads.id, { onDelete: "set null" }),
    consentLogId: uuid("consent_log_id").references(() => consentLogs.id, {
      onDelete: "set null",
    }),
    optionKey: text("option_key").notNull(),
    freeText: text("free_text"),
    pagePath: text("page_path").notNull(),
    createdAt: createdAt(),
  },
  (t) => ({
    sessionIdx: index("idx_pain_points_session").on(t.sessionId, t.createdAt),
    leadIdx: index("idx_pain_points_lead").on(t.leadId, t.createdAt),
  }),
);

export const offerExperimentKits = pgTable(
  "offer_experiment_kits",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    slug: text("slug").notNull().unique(),
    name: text("name").notNull(),
    heroCopy: jsonb("hero_copy").notNull(),
    ctaCopy: text("cta_copy").notNull(),
    auditPromptFrame: text("audit_prompt_frame").notNull(),
    emailFollowupTemplateId: text("email_followup_template_id"),
    crmTag: text("crm_tag").notNull(),
    successMetric: text("success_metric").notNull(),
    status: offerExperimentStatus("status").notNull().default("draft"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => ({
    statusIdx: index("idx_offer_kits_status").on(t.status),
  }),
);

export const offerExperimentAssignments = pgTable(
  "offer_experiment_assignments",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    kitId: uuid("kit_id")
      .notNull()
      .references(() => offerExperimentKits.id, { onDelete: "cascade" }),
    sessionId: text("session_id").notNull(),
    leadId: uuid("lead_id").references(() => leads.id, { onDelete: "set null" }),
    consentLogId: uuid("consent_log_id").references(() => consentLogs.id, {
      onDelete: "set null",
    }),
    variant: text("variant").notNull(),
    assignedAt: timestamp("assigned_at", { withTimezone: true }).notNull().defaultNow(),
    convertedAt: timestamp("converted_at", { withTimezone: true }),
  },
  (t) => ({
    assignmentUnique: unique("offer_assignments_kit_session").on(t.kitId, t.sessionId),
    leadIdx: index("idx_offer_assignments_lead").on(t.leadId, t.assignedAt),
  }),
);

export const snapshotOnboardingRuns = pgTable(
  "snapshot_onboarding_runs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    projectId: uuid("project_id").references(() => projects.id, { onDelete: "set null" }),
    clientName: text("client_name").notNull(),
    niche: niche("niche").notNull(),
    oldUrl: text("old_url").notNull(),
    newRepoUrl: text("new_repo_url").notNull(),
    status: snapshotRunStatus("status").notNull().default("queued"),
    steps: jsonb("steps").notNull(),
    createdById: uuid("created_by_id").references(() => users.id, { onDelete: "set null" }),
    createdAt: createdAt(),
    completedAt: timestamp("completed_at", { withTimezone: true }),
  },
  (t) => ({
    projectIdx: index("idx_snapshot_onboarding_project").on(t.projectId, t.createdAt),
  }),
);

export const snapshotHealthChecks = pgTable(
  "snapshot_health_checks",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    projectId: uuid("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    side: comparatorSide("side").notNull(),
    url: text("url").notNull(),
    deploymentHash: text("deployment_hash"),
    httpStatus: integer("http_status"),
    frameable: boolean("frameable").notNull().default(false),
    bridgeVersion: text("bridge_version"),
    scrollSyncOk: boolean("scroll_sync_ok").notNull().default(false),
    mobileViewportOk: boolean("mobile_viewport_ok").notNull().default(false),
    integrityReport: jsonb("integrity_report").notNull(),
    checkedAt: timestamp("checked_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    projectIdx: index("idx_snapshot_health_project").on(t.projectId, t.checkedAt),
  }),
);

export const phaseScopeBudgets = pgTable(
  "phase_scope_budgets",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    phase: text("phase").notNull().unique(),
    maxDays: integer("max_days").notNull(),
    mustShip: jsonb("must_ship").notNull(),
    stretch: jsonb("stretch").notNull(),
    killCriteria: jsonb("kill_criteria").notNull(),
    owner: text("owner").notNull(),
    status: phaseScopeStatus("status").notNull().default("planned"),
    updatedAt: updatedAt(),
  },
  (t) => ({
    statusIdx: index("idx_phase_scope_status").on(t.status),
  }),
);

export type ConsentLog = typeof consentLogs.$inferSelect;
export type ProjectVersion = typeof projectVersions.$inferSelect;
export type PerformanceDelta = typeof performanceDeltas.$inferSelect;
export type ProofDeltaCard = typeof proofDeltaCards.$inferSelect;
export type InteractionEvent = typeof interactionEvents.$inferSelect;
export type ComparatorAnnotation = typeof comparatorAnnotations.$inferSelect;
export type ComparatorRecording = typeof comparatorRecordings.$inferSelect;
export type DojoPulseScore = typeof dojoPulseScores.$inferSelect;
export type RevenueModel = typeof revenueModels.$inferSelect;
export type LeadIntelligence = typeof leadIntelligence.$inferSelect;
export type SnapshotHealthCheck = typeof snapshotHealthChecks.$inferSelect;
export type PhaseScopeBudget = typeof phaseScopeBudgets.$inferSelect;
