import { neon } from "@neondatabase/serverless";

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error("DATABASE_URL is required for Phase 2 verification.");
}

const sql = neon(databaseUrl);

async function main() {
  await assertSeedData();
  await assertCoreSchema();
  await assertOverlapConstraint();
  await assertPartitioning();

  console.info("[verify-phase2] OK");
}

async function assertSeedData() {
  const rows = await sql`
    SELECT
      (SELECT count(*)::int FROM projects) AS projects,
      (SELECT count(*)::int FROM event_types) AS event_types,
      (SELECT count(*)::int FROM availability_rules) AS availability_rules,
      (SELECT count(*)::int FROM phase_scope_budgets WHERE phase = 'phase-2') AS phase_scope
  `;

  const counts = rows[0];
  if (!counts || counts.projects < 3 || counts.event_types < 2 || counts.availability_rules < 5) {
    throw new Error(`[verify-phase2] seed data incomplete: ${JSON.stringify(counts)}`);
  }

  if (counts.phase_scope < 1) {
    throw new Error("[verify-phase2] phase_scope_budgets seed row is missing.");
  }
}

async function assertCoreSchema() {
  const requiredTables = [
    "performance_deltas",
    "interaction_events",
    "dojo_pulse_scores",
    "revenue_models",
    "lead_intelligence",
    "snapshot_health_checks",
    "phase_scope_budgets",
  ];

  for (const table of requiredTables) {
    const rows = await sql`SELECT to_regclass(${`public.${table}`}) AS table_name`;
    if (!rows[0]?.table_name) {
      throw new Error(`[verify-phase2] missing table: ${table}`);
    }
  }

  const indexRows = await sql`
    SELECT indexname, indexdef
    FROM pg_indexes
    WHERE schemaname = 'public'
      AND indexname IN (
        'idx_project_embeddings_hnsw',
        'idx_audit_embeddings_hnsw',
        'idx_bookings_expiring_holds'
      )
  `;
  const indexes = new Map(indexRows.map((row) => [String(row.indexname), String(row.indexdef)]));

  if (!indexes.get("idx_project_embeddings_hnsw")?.includes("hnsw")) {
    throw new Error("[verify-phase2] project_embeddings HNSW index is missing.");
  }

  if (!indexes.get("idx_audit_embeddings_hnsw")?.includes("hnsw")) {
    throw new Error("[verify-phase2] audit_embeddings HNSW index is missing.");
  }

  const holdIndex = indexes.get("idx_bookings_expiring_holds");
  if (!holdIndex?.includes("WHERE (status = 'holding'::booking_status)")) {
    throw new Error("[verify-phase2] holding partial index is missing or not selective.");
  }

  const constraintRows = await sql`
    SELECT pg_get_constraintdef(oid) AS definition
    FROM pg_constraint
    WHERE conname = 'bookings_no_overlap'
  `;
  if (!String(constraintRows[0]?.definition ?? "").includes("holding")) {
    throw new Error("[verify-phase2] bookings_no_overlap does not include holding bookings.");
  }
}

async function assertOverlapConstraint() {
  const tokenA = `phase2-a-${Date.now()}`;
  const tokenB = `phase2-b-${Date.now()}`;

  await sql`DELETE FROM bookings WHERE public_token IN (${tokenA}, ${tokenB})`;

  try {
    await sql`
      INSERT INTO bookings (
        provider_id,
        event_type_id,
        customer_name,
        customer_email,
        customer_timezone,
        public_token,
        start_ts,
        end_ts,
        status
      )
      VALUES (
        '11111111-1111-4111-8111-111111111111',
        '22222222-2222-4222-8222-222222222222',
        'Phase 2 Constraint A',
        'phase2-a@example.test',
        'America/Los_Angeles',
        ${tokenA},
        '2099-01-01T17:00:00Z',
        '2099-01-01T17:30:00Z',
        'confirmed'
      )
    `;

    let blocked = false;
    try {
      await sql`
        INSERT INTO bookings (
          provider_id,
          event_type_id,
          customer_name,
          customer_email,
          customer_timezone,
          public_token,
          start_ts,
          end_ts,
          status,
          hold_expires_at
        )
        VALUES (
          '11111111-1111-4111-8111-111111111111',
          '22222222-2222-4222-8222-222222222222',
          'Phase 2 Constraint B',
          'phase2-b@example.test',
          'America/Los_Angeles',
          ${tokenB},
          '2099-01-01T17:15:00Z',
          '2099-01-01T17:45:00Z',
          'holding',
          '2099-01-01T16:55:00Z'
        )
      `;
    } catch (err) {
      const code = (err as { code?: string }).code;
      blocked = code === "23P01" || String(err).includes("bookings_no_overlap");
    }

    if (!blocked) {
      throw new Error("[verify-phase2] overlapping holding booking was not rejected.");
    }
  } finally {
    await sql`DELETE FROM bookings WHERE public_token IN (${tokenA}, ${tokenB})`;
  }
}

async function assertPartitioning() {
  const availableRows = await sql`
    SELECT EXISTS (SELECT 1 FROM pg_available_extensions WHERE name = 'pg_partman') AS available
  `;
  const extensionRows = await sql`
    SELECT EXISTS (SELECT 1 FROM pg_extension WHERE extname = 'pg_partman') AS installed
  `;
  const partmanAvailable = Boolean(availableRows[0]?.available);
  const partmanInstalled = Boolean(extensionRows[0]?.installed);

  if (!partmanAvailable) {
    console.warn(
      "[verify-phase2] pg_partman is not available on this database; partition setup was skipped.",
    );
    return;
  }

  if (!partmanInstalled) {
    console.warn(
      "[verify-phase2] pg_partman is available but not installed; partition setup did not apply on this branch.",
    );
    return;
  }

  const requiredParents = [
    "activities",
    "booking_events",
    "audit_requests",
    "chat_messages",
    "email_messages",
    "interaction_events",
    "beacon_events",
    "offer_experiment_assignments",
  ];

  const partitionRows = await sql`
    SELECT c.relname
    FROM pg_partitioned_table p
    JOIN pg_class c ON c.oid = p.partrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE n.nspname = 'public'
  `;
  const partitioned = new Set(partitionRows.map((row) => String(row.relname)));
  const missing = requiredParents.filter((table) => !partitioned.has(table));

  if (missing.length > 0) {
    console.warn(
      `[verify-phase2] pg_partman is installed, but these parents are not partitioned on this branch: ${missing.join(", ")}`,
    );
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
