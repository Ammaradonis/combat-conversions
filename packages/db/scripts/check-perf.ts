import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

import { neon } from "@neondatabase/serverless";

import { HOT_QUERIES } from "../perf.queries";

type ExplainPlan = {
  "Execution Time"?: number;
  Plan?: {
    "Actual Total Time"?: number;
  };
};

const root = path.resolve(import.meta.dirname, "..");
const budgetPath = path.join(root, "perf.budget.json");
const artifactDir = path.resolve(root, "..", "..", ".tmp", "db-perf");

async function main() {
  const budget = JSON.parse(await readFile(budgetPath, "utf8")) as Record<string, number>;
  const missing = HOT_QUERIES.filter((query) => budget[query.id] !== query.budgetMs);

  if (missing.length > 0) {
    throw new Error(
      `perf.budget.json is out of sync: ${missing.map((query) => query.id).join(", ")}`,
    );
  }

  const databaseUrl = process.env.SHADOW_DATABASE_URL ?? process.env.DATABASE_URL;
  if (!databaseUrl) {
    console.warn("[db-perf] SHADOW_DATABASE_URL/DATABASE_URL not set; budget sync passed.");
    return;
  }

  await mkdir(artifactDir, { recursive: true });
  const sql = neon(databaseUrl);
  const results: Array<{ id: string; budgetMs: number; actualMs: number }> = [];

  for (const query of HOT_QUERIES) {
    const rows = await sql(explainSql(query.id));
    const plan = rows[0]?.["QUERY PLAN"] as ExplainPlan[] | undefined;
    const rootPlan = plan?.[0];
    const actualMs = rootPlan?.["Execution Time"] ?? rootPlan?.Plan?.["Actual Total Time"] ?? 0;

    await writeFile(
      path.join(artifactDir, `${query.id}.json`),
      JSON.stringify(plan ?? rows, null, 2),
    );

    if (actualMs > query.budgetMs) {
      throw new Error(`${query.id} took ${actualMs.toFixed(2)}ms; budget is ${query.budgetMs}ms`);
    }

    results.push({ id: query.id, budgetMs: query.budgetMs, actualMs });
  }

  await writeFile(path.join(artifactDir, "summary.json"), JSON.stringify(results, null, 2));
  console.info(`[db-perf] ${results.length} hot-query budgets passed.`);
}

function explainSql(id: string): string {
  const zeroVector = `[${Array.from({ length: 1536 }, () => "0").join(",")}]`;

  const queries: Record<string, string> = {
    "availability.range": `
      EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON)
      SELECT b.id
      FROM bookings b
      WHERE b.provider_id = '11111111-1111-4111-8111-111111111111'
        AND b.start_ts >= now()
        AND b.start_ts < now() + interval '30 days'
      UNION ALL
      SELECT ar.id
      FROM availability_rules ar
      WHERE ar.provider_id = '11111111-1111-4111-8111-111111111111'
    `,
    "search.semantic": `
      EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON)
      SELECT pe.project_id
      FROM project_embeddings pe
      ORDER BY pe.embedding <=> '${zeroVector}'::vector
      LIMIT 24
    `,
    "lead.scoreRecompute": `
      EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON)
      SELECT a.type, a.data, a.created_at
      FROM activities a
      WHERE a.lead_id = '11111111-1111-4111-8111-111111111111'
        AND a.created_at > now() - interval '90 days'
      ORDER BY a.created_at DESC
    `,
    "projects.grid": `
      EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON)
      SELECT id, slug, client_name, client_location, niche, tagline, conversion_lift, featured, sort_order, published_at
      FROM projects
      WHERE published_at IS NOT NULL
      ORDER BY sort_order ASC, published_at DESC
      LIMIT 24
    `,
  };

  const query = queries[id];
  if (!query) {
    throw new Error(`No EXPLAIN SQL registered for ${id}.`);
  }

  return query;
}

main().catch((err) => {
  console.error("[db-perf] failed:", err);
  process.exit(1);
});
