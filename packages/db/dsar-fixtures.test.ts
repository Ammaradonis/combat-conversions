import { describe, expect, it } from "vitest";

import { CIE_DSAR_FIXTURES } from "./dsar-fixtures";

describe("CIE DSAR fixture coverage", () => {
  it("covers every CIE table that stores lead, session, or email-derived identifiers", () => {
    expect(CIE_DSAR_FIXTURES.map((fixture) => fixture.tableName).sort()).toEqual(
      [
        "beacon_events",
        "beacon_sessions",
        "beacon_sites",
        "comparator_recordings",
        "consent_log",
        "intent_timeline_explanations",
        "interaction_events",
        "lead_belt_promotions",
        "lead_enrichment_runs",
        "lead_intelligence",
        "nba_feedback",
        "offer_experiment_assignments",
        "pain_points",
        "revenue_models",
        "sequence_runs",
        "session_annotations",
        "simulation_variants",
      ].sort(),
    );
  });

  it("declares at least one identifier and one delete strategy for each table", () => {
    for (const fixture of CIE_DSAR_FIXTURES) {
      expect(fixture.identifierColumns.length).toBeGreaterThan(0);
      expect(fixture.deleteStrategy).toMatch(/cascade-from-lead|delete-by-identifier|anonymize/);
    }
  });
});
