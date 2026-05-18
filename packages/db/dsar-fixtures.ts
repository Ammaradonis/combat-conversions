// DSAR coverage map for Phase 2 CIE tables.
//
// Runtime export/delete workflows land in Phase 9 (E-30), but Phase 2 commits
// the identifier inventory now so new CIE tables cannot silently bypass privacy
// coverage.

export type DsarIdentifierColumn = "leadId" | "sessionId" | "emailHash" | "recordingId";

export type DsarTableFixture = {
  tableName: string;
  identifierColumns: DsarIdentifierColumn[];
  deleteStrategy: "cascade-from-lead" | "delete-by-identifier" | "anonymize";
};

export const CIE_DSAR_FIXTURES = [
  {
    tableName: "consent_log",
    identifierColumns: ["leadId", "sessionId", "emailHash"],
    deleteStrategy: "anonymize",
  },
  {
    tableName: "interaction_events",
    identifierColumns: ["leadId", "sessionId"],
    deleteStrategy: "delete-by-identifier",
  },
  {
    tableName: "session_annotations",
    identifierColumns: ["leadId", "recordingId"],
    deleteStrategy: "delete-by-identifier",
  },
  {
    tableName: "comparator_recordings",
    identifierColumns: ["leadId", "sessionId", "recordingId"],
    deleteStrategy: "delete-by-identifier",
  },
  {
    tableName: "revenue_models",
    identifierColumns: ["leadId"],
    deleteStrategy: "cascade-from-lead",
  },
  {
    tableName: "simulation_variants",
    identifierColumns: ["leadId"],
    deleteStrategy: "cascade-from-lead",
  },
  {
    tableName: "beacon_sites",
    identifierColumns: ["leadId"],
    deleteStrategy: "cascade-from-lead",
  },
  {
    tableName: "beacon_sessions",
    identifierColumns: ["sessionId"],
    deleteStrategy: "delete-by-identifier",
  },
  {
    tableName: "beacon_events",
    identifierColumns: ["sessionId"],
    deleteStrategy: "delete-by-identifier",
  },
  {
    tableName: "lead_intelligence",
    identifierColumns: ["leadId"],
    deleteStrategy: "cascade-from-lead",
  },
  {
    tableName: "lead_enrichment_runs",
    identifierColumns: ["leadId"],
    deleteStrategy: "cascade-from-lead",
  },
  {
    tableName: "lead_belt_promotions",
    identifierColumns: ["leadId"],
    deleteStrategy: "cascade-from-lead",
  },
  {
    tableName: "intent_timeline_explanations",
    identifierColumns: ["leadId"],
    deleteStrategy: "cascade-from-lead",
  },
  {
    tableName: "pain_points",
    identifierColumns: ["leadId", "sessionId"],
    deleteStrategy: "delete-by-identifier",
  },
  {
    tableName: "offer_experiment_assignments",
    identifierColumns: ["leadId", "sessionId"],
    deleteStrategy: "delete-by-identifier",
  },
  {
    tableName: "sequence_runs",
    identifierColumns: ["leadId"],
    deleteStrategy: "cascade-from-lead",
  },
  {
    tableName: "nba_feedback",
    identifierColumns: ["leadId"],
    deleteStrategy: "cascade-from-lead",
  },
] as const satisfies readonly DsarTableFixture[];

export const EXPECTED_CIE_DSAR_TABLES = CIE_DSAR_FIXTURES.map((fixture) => fixture.tableName);
