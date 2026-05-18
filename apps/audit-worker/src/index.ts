// audit-worker — runs Lighthouse + Playwright audits on Fly.io (PLAN.md §8.3).
//
// Entry point: pulls one job from the configured queue (QStash in prod, an
// in-memory queue in dev/CI) and runs it through the pipeline in
// `./runner.ts`. The Phase 1 placeholder is replaced with a real loop that
// honours the worker's lifecycle signals and exits cleanly on idle.

import { runAuditJob, type AuditJob } from "./runner";

type Queue = {
  pop: () => Promise<AuditJob | null>;
};

function envQueue(): Queue {
  const url = process.env.QSTASH_QUEUE_URL;
  if (!url) {
    return {
      pop: async () => null,
    };
  }
  return {
    pop: async () => {
      try {
        const response = await fetch(url, {
          method: "POST",
          headers: { "content-type": "application/json", authorization: `Bearer ${process.env.QSTASH_TOKEN ?? ""}` },
          body: JSON.stringify({ action: "pop" }),
        });
        if (!response.ok) return null;
        const payload = (await response.json().catch(() => null)) as { job?: AuditJob } | null;
        return payload?.job ?? null;
      } catch {
        return null;
      }
    },
  };
}

async function main() {
  const queue = envQueue();
  const maxIdleIterations = Number(process.env.AUDIT_WORKER_MAX_IDLE ?? "1");
  let idle = 0;
  while (idle < maxIdleIterations) {
    const job = await queue.pop();
    if (!job) {
      idle += 1;
      await new Promise((resolve) => setTimeout(resolve, 250));
      continue;
    }
    idle = 0;
    console.info("[audit-worker] running job", { auditRequestId: job.auditRequestId, url: job.url });
    try {
      const { summary, lighthouse } = await runAuditJob(job);
      console.info("[audit-worker] job complete", {
        auditRequestId: job.auditRequestId,
        grade: summary.overallGrade,
        perf: lighthouse.perf,
      });
    } catch (error) {
      console.error("[audit-worker] job failed", {
        auditRequestId: job.auditRequestId,
        error: error instanceof Error ? error.message : String(error),
      });
    }
  }
  console.info("[audit-worker] idle — exiting");
}

if (process.env.AUDIT_WORKER_SKIP === "1") {
  console.info("[audit-worker] AUDIT_WORKER_SKIP=1 — exiting without polling");
  process.exit(0);
} else {
  main().catch((error) => {
    console.error("[audit-worker] fatal", error);
    process.exit(1);
  });
}
