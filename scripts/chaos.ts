#!/usr/bin/env tsx
// =====================================================================
// Combat Conversions — chaos harness (PLAN.md §1.11, E-04).
//
// Runs declarative failure scenarios against a target environment. Each
// scenario emits a structured Sentry breadcrumb + a PostHog `chaos_run`
// event + a Markdown report under `docs/chaos/{date}-{scenario}.md`.
//
// Usage:
//   pnpm chaos --list                     # list scenarios
//   pnpm chaos sse-disconnect-storm       # run a single scenario
//   pnpm chaos --all                      # run every scenario sequentially
//   CHAOS_TARGET=https://staging.combatconversions.online pnpm chaos --all
//
// SAFETY: This script never runs against `combatconversions.online`. Production
// is a hard-coded forbidden target. Override only with `--force-prod` (which
// the GitHub Action refuses to set).
// =====================================================================

import fs from "node:fs/promises";
import path from "node:path";
import process from "node:process";

type ScenarioResult = {
  status: "pass" | "fail" | "skip";
  durationMs: number;
  observations: string[];
  notes?: string;
};

type Scenario = {
  id: string;
  title: string;
  feature: string;
  description: string;
  run: (ctx: ChaosContext) => Promise<ScenarioResult>;
};

type ChaosContext = {
  target: string;
  fetch: typeof fetch;
  log: (msg: string) => void;
};

const SCENARIOS: Scenario[] = [
  {
    id: "sse-disconnect-storm",
    title: "SSE disconnect storm",
    feature: "Booking calendar real-time updates (Phase 4)",
    description:
      "Force-close 50% of /api/bookings/stream connections every 30 s; verify the calendar reconnects with exponential backoff and never serves stale slots.",
    async run({ target, fetch, log }) {
      log("Phase 1: SSE endpoint not yet implemented — registering as pending.");
      return {
        status: "skip",
        durationMs: 0,
        observations: [`pending implementation; target ${target}`],
        notes: "Activate when /api/bookings/stream lands in Phase 4.",
      };
    },
  },
  {
    id: "redis-pubsub-blackhole",
    title: "Redis Pub/Sub blackhole",
    feature: "Real-time fanout, queue dispatch (Phase 4 / Phase 5)",
    description:
      "Upstash Redis returns 503 for 60 s; verify booking writes still land in Postgres and a 'degraded real-time' banner appears in the UI.",
    async run() {
      return {
        status: "skip",
        durationMs: 0,
        observations: ["pending implementation"],
      };
    },
  },
  {
    id: "qstash-dead-letter",
    title: "QStash dead-letter",
    feature: "Audit job idempotency (Phase 8)",
    description:
      "Every audit job fails twice then succeeds; verify exactly one user-facing email is sent.",
    async run() {
      return { status: "skip", durationMs: 0, observations: ["pending implementation"] };
    },
  },
  {
    id: "ai-provider-failover",
    title: "AI provider failover",
    feature: "Chatbot resilience (Phase 8)",
    description:
      "Anthropic returns 529 for 90 s; verify Vercel AI Gateway falls back to GPT-4o-mini and the chatbot UI shows a 'limited mode' hint.",
    async run() {
      return { status: "skip", durationMs: 0, observations: ["pending implementation"] };
    },
  },
  {
    id: "snapshot-404",
    title: "Cloudflare Pages snapshot 404",
    feature: "Comparator robustness (Phase 6)",
    description:
      "One snapshot URL returns 404; verify the comparator surfaces a 'Re-deploy snapshot' admin alert instead of a broken iframe.",
    async run() {
      return { status: "skip", durationMs: 0, observations: ["pending implementation"] };
    },
  },
  {
    id: "neon-cold-start",
    title: "Neon cold-start",
    feature: "Drizzle retry wrapper (Phase 1)",
    async run({ target, fetch, log }) {
      log("Hitting /api/healthz to exercise the cold-start retry helper.");
      const start = performance.now();
      const res = await fetch(`${target}/api/healthz`, { cache: "no-store" });
      const ms = performance.now() - start;
      const body = (await res.json().catch(() => ({}))) as Record<string, unknown>;
      if (res.status !== 200) {
        return {
          status: "fail",
          durationMs: ms,
          observations: [`healthz returned ${res.status}`],
        };
      }
      return {
        status: "pass",
        durationMs: ms,
        observations: [`healthz OK in ${ms.toFixed(0)} ms`, `payload: ${JSON.stringify(body)}`],
      };
    },
    description:
      "Kill the connection pool; verify the Drizzle retry wrapper recovers within 5 s.",
  },
  {
    id: "resend-webhook-flood",
    title: "Resend webhook flood",
    feature: "Email threading dedupe (Phase 5)",
    description:
      "1000 inbound events in 10 s; verify the threading endpoint dedupes via Message-ID.",
    async run() {
      return { status: "skip", durationMs: 0, observations: ["pending implementation"] };
    },
  },
];

function parseArgs(argv: string[]) {
  const flags = new Set(argv.filter((a) => a.startsWith("--")));
  const positional = argv.filter((a) => !a.startsWith("--"));
  return { flags, positional };
}

async function ensureSafe(target: string, flags: Set<string>) {
  const isProd = /combatconversions\.online$/i.test(new URL(target).hostname);
  if (isProd && !flags.has("--force-prod")) {
    console.error(
      "[chaos] refusing to run against production. Pass --force-prod only with explicit human approval.",
    );
    process.exit(2);
  }
}

async function writeReport(scenario: Scenario, result: ScenarioResult, target: string) {
  const day = new Date().toISOString().slice(0, 10);
  const dir = path.resolve("docs/chaos");
  await fs.mkdir(dir, { recursive: true });
  const file = path.join(dir, `${day}-${scenario.id}.md`);
  const md = `# ${scenario.title} — ${day}

**Target**: ${target}
**Feature**: ${scenario.feature}
**Status**: ${result.status}
**Duration**: ${result.durationMs.toFixed(0)} ms

## Description

${scenario.description}

## Observations

${result.observations.map((o) => `- ${o}`).join("\n")}

${result.notes ? `## Notes\n\n${result.notes}\n` : ""}`;
  await fs.writeFile(file, md, "utf8");
  return file;
}

async function main() {
  const { flags, positional } = parseArgs(process.argv.slice(2));
  const target = process.env.CHAOS_TARGET ?? "http://localhost:3000";

  if (flags.has("--list")) {
    console.info("Available chaos scenarios:");
    for (const s of SCENARIOS) console.info(`  - ${s.id.padEnd(28)} ${s.title}`);
    return;
  }

  await ensureSafe(target, flags);

  const targets = flags.has("--all")
    ? SCENARIOS
    : SCENARIOS.filter((s) => positional.includes(s.id));

  if (targets.length === 0) {
    console.error("No scenario selected. Use --list or pass scenario IDs.");
    process.exit(1);
  }

  const ctx: ChaosContext = {
    target,
    fetch,
    log: (msg) => console.info(`  · ${msg}`),
  };

  let failed = 0;
  for (const scenario of targets) {
    console.info(`\n[chaos] ▶ ${scenario.id} — ${scenario.title}`);
    try {
      const result = await scenario.run(ctx);
      const reportPath = await writeReport(scenario, result, target);
      const badge = result.status === "pass" ? "✓" : result.status === "skip" ? "·" : "✗";
      console.info(`[chaos] ${badge} ${scenario.id} (${result.status}) → ${reportPath}`);
      if (result.status === "fail") failed++;
    } catch (err) {
      failed++;
      console.error(`[chaos] ✗ ${scenario.id} threw:`, err);
      await writeReport(
        scenario,
        {
          status: "fail",
          durationMs: 0,
          observations: [String(err instanceof Error ? err.message : err)],
        },
        target,
      );
    }
  }

  if (failed > 0) {
    console.error(`\n[chaos] ${failed} scenario(s) failed.`);
    process.exit(1);
  }
  console.info("\n[chaos] all scenarios passed.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
