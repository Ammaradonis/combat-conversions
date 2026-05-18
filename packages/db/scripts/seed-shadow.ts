import { neon } from "@neondatabase/serverless";

const databaseUrl = process.env.SHADOW_DATABASE_URL ?? process.env.DATABASE_URL;
const projectCount = Number(process.env.SHADOW_PROJECT_ROWS ?? 10_000);
const activityCount = Number(process.env.SHADOW_ACTIVITY_ROWS ?? 1_000_000);

async function main() {
  if (!databaseUrl) {
    console.warn("[seed-shadow] SHADOW_DATABASE_URL/DATABASE_URL not set; skipping shadow seed.");
    return;
  }

  const sql = neon(databaseUrl);
  console.info(
    `[seed-shadow] replaying production-shaped seed: ${projectCount} projects, ${activityCount} activities`,
  );

  await sql`
    INSERT INTO projects (
      slug,
      client_name,
      niche,
      tagline,
      summary,
      case_study,
      old_url,
      new_url,
      metrics_before,
      metrics_after,
      key_features,
      tech_stack,
      published_at
    )
    SELECT
      'shadow-project-' || gs,
      'Shadow Academy ' || gs,
      'bjj'::niche,
      'Shadow migration project',
      '{"root":{"type":"root","children":[]}}'::jsonb,
      '{"root":{"type":"root","children":[]}}'::jsonb,
      'https://old-shadow-' || gs || '.combatconversions.online',
      'https://new-shadow-' || gs || '.combatconversions.online',
      '{"lighthouse":{"perf":60,"a11y":80,"bp":80,"seo":75}}'::jsonb,
      '{"lighthouse":{"perf":95,"a11y":98,"bp":100,"seo":96}}'::jsonb,
      '[]'::jsonb,
      '[]'::jsonb,
      now()
    FROM generate_series(1, ${projectCount}) AS gs
    ON CONFLICT (slug) DO NOTHING
  `;

  await sql`
    INSERT INTO leads (id, email, source, score, status)
    VALUES (
      '11111111-1111-4111-8111-111111111111',
      'shadow-hot-lead@example.test',
      'shadow',
      75,
      'new'::lead_status
    )
    ON CONFLICT (id) DO NOTHING
  `;

  await sql`
    INSERT INTO leads (email, source, score, status)
    SELECT
      'shadow-lead-' || gs || '@example.test',
      'shadow',
      (gs % 100)::int,
      'new'::lead_status
    FROM generate_series(1, 10000) AS gs
  `;

  await sql`
    INSERT INTO activities (lead_id, type, data, created_at)
    SELECT
      '11111111-1111-4111-8111-111111111111',
      'page_view'::activity_type,
      jsonb_build_object('path', '/shadow/' || gs),
      now() - ((gs % 90) || ' days')::interval
    FROM generate_series(1, ${activityCount}) AS gs
  `;

  console.info("[seed-shadow] OK");
}

main().catch((err) => {
  console.error("[seed-shadow] failed:", err);
  process.exit(1);
});
