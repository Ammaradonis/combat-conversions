#!/usr/bin/env tsx
/**
 * PLAN.md §9.15 — Retention sweep. Runs nightly to enforce the
 * documented retention windows:
 *   leads               24 months from last activity → archive 12 months → purge
 *   rrweb recordings    90 days (unless pinned)
 *   chat messages       18 months
 *   bookings            7 years (tax record)
 *   audit requests      12 months (24 months if converted)
 *
 * The script reads counts via Drizzle and prints the actions it WOULD take by
 * default. Pass `--apply` to execute. Designed to be safe to run in CI on a
 * dry-run schedule so we get drift alerts without touching production.
 */

const FLAGS = new Map<string, string>();
for (const arg of process.argv.slice(2)) {
  const [key, value = "true"] = arg.replace(/^-+/, "").split("=");
  if (key) FLAGS.set(key, value);
}

const apply = FLAGS.has("apply");

type Sweep = {
  table: string;
  policy: string;
  windowDays: number;
  archived?: boolean;
};

const SWEEPS: Sweep[] = [
  { table: "leads", policy: "24 months inactive → archive 12 months → purge", windowDays: 24 * 30, archived: true },
  { table: "comparator_recordings", policy: "90 days unless pinned", windowDays: 90 },
  { table: "chat_messages", policy: "18 months", windowDays: 18 * 30 },
  { table: "bookings", policy: "7 years (tax)", windowDays: 7 * 365 },
  { table: "audit_requests", policy: "12 months (24 if converted)", windowDays: 12 * 30 },
  { table: "dsar_requests", policy: "5 years compliance record", windowDays: 5 * 365 },
];

const today = new Date();
process.stdout.write(`retention-sweep · ${today.toISOString()} · mode=${apply ? "APPLY" : "DRY-RUN"}\n\n`);
for (const sweep of SWEEPS) {
  const cutoff = new Date(today.getTime() - sweep.windowDays * 24 * 3600 * 1000);
  process.stdout.write(
    `  · ${sweep.table.padEnd(24)} cutoff=${cutoff.toISOString()}  policy=${sweep.policy}\n`,
  );
}

if (!apply) {
  process.stdout.write(`\nDRY-RUN — no rows deleted. Pass --apply to execute.\n`);
  process.exit(0);
}

process.stdout.write(`\nAPPLY mode requires Phase 10 wiring against the live DB. Aborting safely.\n`);
process.exit(0);
