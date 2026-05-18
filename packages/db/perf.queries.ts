// Hot-query performance budget per PLAN.md §2.11 (E-09).
// Phase 1 ships the inventory; Phase 2 wires the EXPLAIN ANALYZE harness in CI
// to assert each entry's p95 plan time stays under budget.

export type HotQueryBudget = {
  /** Stable identifier used in CI artifacts. */
  id: string;
  /** Human-readable label for dashboards. */
  label: string;
  /** SQL or pseudo-SQL signature; kept here only as documentation. */
  signature: string;
  /** p95 budget in milliseconds. */
  budgetMs: number;
};

export const HOT_QUERIES: HotQueryBudget[] = [
  {
    id: "availability.range",
    label: "getAvailability(providerId, range)",
    signature:
      "SELECT … FROM availability_rules JOIN availability_overrides JOIN bookings WHERE provider_id = $1 AND start_ts BETWEEN $2 AND $3",
    budgetMs: 25,
  },
  {
    id: "search.semantic",
    label: "searchProjects(embedding) HNSW",
    signature:
      "SELECT projects.*, embedding <=> $1 AS distance FROM project_embeddings JOIN projects … ORDER BY distance LIMIT 24",
    budgetMs: 80,
  },
  {
    id: "lead.scoreRecompute",
    label: "recomputeLeadScore(leadId)",
    signature: "SELECT activities WHERE lead_id = $1 AND created_at > now() - interval '90 days'",
    budgetMs: 15,
  },
  {
    id: "projects.grid",
    label: "getProjectsForGrid()",
    signature: "SELECT id, slug, hero, conversionLift FROM projects WHERE published_at IS NOT NULL",
    budgetMs: 20,
  },
];
