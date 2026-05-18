#!/usr/bin/env tsx

import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";

import { SCHEMA_HASH, SNAPSHOT_HEADERS, createBridgeScript } from "@cc/comparator-protocol";

import { runDemoCheck } from "./demo-check";

type Side = "old" | "new";

type OnboardingStepStatus = "queued" | "running" | "succeeded" | "skipped" | "failed";

type OnboardingStep = {
  id: string;
  label: string;
  status: OnboardingStepStatus;
  summary: string;
  startedAt?: string;
  completedAt?: string;
};

type OnboardingOptions = {
  slug: string;
  clientName: string;
  niche: string;
  location: string;
  oldUrl?: string;
  newRepoUrl?: string;
  oldLabel: string;
  newLabel: string;
  testimonialStatus: string;
  visibility: "draft" | "public";
};

const options = parseArgs(process.argv.slice(2));
const root = process.cwd();
const snapshotRoot = path.join(root, "snapshots", options.slug);
const publicRoot = path.join(root, "apps", "web", "public", "snapshots", options.slug);

async function main() {
  const steps = createSteps();
  await writeRunLog(steps);

  await runStep(steps, "cloudflare-projects", async (step) => {
    step.status = "skipped";
    step.summary =
      process.env.CLOUDFLARE_ACCOUNT_ID && process.env.CLOUDFLARE_API_TOKEN
        ? "Cloudflare credentials are present; the admin wizard can call the Pages API during production onboarding."
        : "Cloudflare credentials are not present locally; continuing with local static snapshot scaffolds.";
  });

  await runStep(steps, "dns", async (step) => {
    step.status = "skipped";
    step.summary =
      process.env.CF_ZONE_ID && process.env.CLOUDFLARE_API_TOKEN
        ? "Cloudflare DNS credentials are present; custom-domain provisioning is ready for the admin wizard."
        : "No Cloudflare zone credentials available in this shell; DNS provisioning is deferred to production secrets.";
  });

  await runStep(steps, "scaffold", async (step) => {
    for (const side of ["old", "new"] as const) {
      await scaffoldSnapshot(side);
    }
    step.summary = "Local snapshot repositories and public static mirrors were scaffolded.";
  });

  const manifest = {
    slug: options.slug,
    clientName: options.clientName,
    niche: options.niche,
    location: options.location,
    oldUrl: `/snapshots/${options.slug}/old/index.html`,
    newUrl: `/snapshots/${options.slug}/new/index.html`,
    sourceOldUrl: options.oldUrl,
    newRepoUrl: options.newRepoUrl ?? `snapshots/${options.slug}/new`,
    versionLabels: { old: options.oldLabel, new: options.newLabel },
    testimonialStatus: options.testimonialStatus,
    visibility: options.visibility,
    cloudflareProjects: [`old-${options.slug}`, `new-${options.slug}`],
    bridgeHash: SCHEMA_HASH,
    secondaryMirrors: {
      old: `/snapshots/${options.slug}/old/index.html`,
      new: `/snapshots/${options.slug}/new/index.html`,
    },
    onboardingSteps: steps,
  };

  await writeFile(
    path.join(snapshotRoot, "manifest.json"),
    `${JSON.stringify(manifest, null, 2)}\n`,
    "utf8",
  );

  await runStep(steps, "seed", async (step) => {
    step.summary =
      "Manifest now contains Payload-ready project, version, highlight, and onboarding metadata.";
  });

  await runStep(steps, "deploy-hooks", async (step) => {
    step.status = "skipped";
    step.summary =
      "Deploy hook URLs are not configured in local development; GitHub Actions deploy files were written instead.";
  });

  await runStep(steps, "health", async (step) => {
    const report = await runDemoCheck({ project: options.slug, updateManifest: true });
    step.summary = report.ok
      ? `Snapshot health passed with last-known-good ${report.lastKnownGoodHash}.`
      : `Snapshot health needs remediation; last-known-good ${report.lastKnownGoodHash}.`;
    if (!report.ok) step.status = "failed";
  });

  const hydratedManifest = await readFile(path.join(snapshotRoot, "manifest.json"), "utf8")
    .then((value) => JSON.parse(value) as Record<string, unknown>)
    .catch(() => ({}));
  await writeFile(
    path.join(snapshotRoot, "manifest.json"),
    `${JSON.stringify({ ...hydratedManifest, ...manifest, onboardingSteps: steps }, null, 2)}\n`,
    "utf8",
  );
  await writeRunLog(steps);
  console.info(`[snapshot] ${options.slug} scaffolded`);
  console.info(`[snapshot] old: ${manifest.oldUrl}`);
  console.info(`[snapshot] new: ${manifest.newUrl}`);
  console.info(`[snapshot] bridge: ${SCHEMA_HASH}`);
  console.info(`[snapshot] Run: pnpm demo:check --project ${options.slug}`);
}

async function scaffoldSnapshot(side: Side) {
  const repoDir = path.join(snapshotRoot, side);
  const publicDir = path.join(publicRoot, side);
  await mkdir(path.join(repoDir, ".github", "workflows"), { recursive: true });
  await mkdir(publicDir, { recursive: true });

  await writeFile(path.join(repoDir, "_headers"), SNAPSHOT_HEADERS, "utf8");
  await writeFile(path.join(publicDir, "_headers"), SNAPSHOT_HEADERS, "utf8");
  await writeFile(path.join(repoDir, "sync-bridge.js"), createBridgeScript({ side }), "utf8");
  await writeFile(path.join(publicDir, "sync-bridge.js"), createBridgeScript({ side }), "utf8");
  await writeFile(path.join(repoDir, "index.html"), pageHtml(side), "utf8");
  await writeFile(path.join(publicDir, "index.html"), pageHtml(side), "utf8");
  await writeFile(path.join(repoDir, "wrangler.toml"), wranglerConfig(side), "utf8");
  await writeFile(
    path.join(repoDir, ".github", "workflows", "deploy.yml"),
    deployWorkflow(side),
    "utf8",
  );
}

function pageHtml(side: Side) {
  const isOld = side === "old";
  const title = isOld ? "Hello" : "Goodbye";
  const button = isOld ? "Contact us" : "Book intro class";
  const bridge = createBridgeScript({ side });
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width,initial-scale=1" />
    <title>${title} snapshot</title>
    <script data-cc-bridge-hash="${hashFromBridge(bridge)}">${bridge}</script>
    <style>
      body { margin: 0; min-height: 180vh; font-family: Arial, sans-serif; background: ${isOld ? "#f3f4f6" : "#fafaf7"}; color: #111827; }
      main { padding: 32px; }
      .hero { min-height: 82vh; display: grid; align-content: center; }
      button { margin-top: 18px; padding: 12px 18px; border-radius: 8px; border: ${isOld ? "1px solid #111827" : "0"}; background: ${isOld ? "#ffffff" : "#1a57ff"}; color: ${isOld ? "#111827" : "#ffffff"}; }
      section { margin-top: 80px; padding: 24px; border: 1px solid #ddd; background: #fff; }
    </style>
  </head>
  <body>
    <main>
      <div class="hero" data-cc-section>
        <p>${isOld ? "Original academy page" : "Revamped academy page"}</p>
        <h1>${title} from ${side}-${options.slug}</h1>
        <p>${isOld ? "The original flow hides the trial path below scattered content." : "The new flow brings proof, schedule, and action into one path."}</p>
        <button data-cc-cta="primary">${button}</button>
      </div>
      <section data-cc-section>
        <h2>${isOld ? "Dense schedule" : "Beginner-ready schedule"}</h2>
        <p>Scroll syncing and section telemetry are emitted by sync-bridge.js.</p>
      </section>
    </main>
  </body>
</html>
`;
}

function hashFromBridge(bridge: string) {
  const match = /schemaHash = "([^"]+)"/.exec(bridge);
  return match?.[1] ?? "unknown";
}

function wranglerConfig(side: Side) {
  return `name = "${side}-${options.slug}"
pages_build_output_dir = "."
compatibility_date = "2026-05-17"
`;
}

function deployWorkflow(side: Side) {
  return `name: Verify and deploy ${side}-${options.slug}

on:
  push:
    branches: [main]

jobs:
  verify-bridge:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Verify snapshot headers and bridge
        run: |
          test -f _headers
          test -f sync-bridge.js
          grep -q "frame-ancestors https://combatconversions.online https://www.combatconversions.online" _headers
          grep -q "${hashFromBridge(createBridgeScript({ side }))}" sync-bridge.js
  deploy:
    needs: verify-bridge
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: cloudflare/wrangler-action@v3
        with:
          apiToken: \${{ secrets.CLOUDFLARE_API_TOKEN }}
          accountId: \${{ secrets.CLOUDFLARE_ACCOUNT_ID }}
          command: pages deploy . --project-name=${side}-${options.slug}
`;
}

function createSteps(): OnboardingStep[] {
  return [
    step("cloudflare-projects", "Create Cloudflare Pages projects"),
    step("dns", "Provision custom domains and DNS"),
    step("scaffold", "Scaffold GitHub snapshot repositories"),
    step("seed", "Seed Payload project metadata"),
    step("deploy-hooks", "Trigger initial deploy hooks"),
    step("health", "Run snapshot health and performance baseline"),
  ];
}

function step(id: string, label: string): OnboardingStep {
  return { id, label, status: "queued", summary: "Waiting to run." };
}

async function runStep(
  steps: OnboardingStep[],
  id: string,
  action: (step: OnboardingStep) => Promise<void>,
) {
  const target = steps.find((candidate) => candidate.id === id);
  if (!target) throw new Error(`Unknown onboarding step: ${id}`);
  target.status = "running";
  target.startedAt = new Date().toISOString();
  try {
    await action(target);
    if (target.status === "running") target.status = "succeeded";
  } catch (error) {
    target.status = "failed";
    target.summary = error instanceof Error ? error.message : String(error);
  } finally {
    target.completedAt = new Date().toISOString();
    await writeRunLog(steps);
  }
}

async function writeRunLog(steps: OnboardingStep[]) {
  const logRoot = path.join(root, ".tmp", "snapshot-onboarding");
  await mkdir(logRoot, { recursive: true });
  await writeFile(
    path.join(logRoot, `${options.slug}.json`),
    `${JSON.stringify(
      {
        slug: options.slug,
        clientName: options.clientName,
        status: steps.some((candidate) => candidate.status === "failed") ? "failed" : "running",
        steps,
        updatedAt: new Date().toISOString(),
      },
      null,
      2,
    )}\n`,
    "utf8",
  );
}

function parseArgs(argv: string[]): OnboardingOptions {
  const parsed: OnboardingOptions = {
    slug: "demo",
    clientName: "Demo Academy",
    niche: "bjj",
    location: "San Diego, CA",
    oldLabel: "Before",
    newLabel: "After",
    testimonialStatus: "pending",
    visibility: "draft",
  };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    const next = argv[index + 1];
    if (arg === "--slug" || arg === "--project" || arg === "-p") {
      parsed.slug = next ?? parsed.slug;
      index += 1;
    } else if (arg === "--client-name") {
      parsed.clientName = next ?? parsed.clientName;
      index += 1;
    } else if (arg === "--niche") {
      parsed.niche = next ?? parsed.niche;
      index += 1;
    } else if (arg === "--location") {
      parsed.location = next ?? parsed.location;
      index += 1;
    } else if (arg === "--old-url") {
      if (next) parsed.oldUrl = next;
      index += 1;
    } else if (arg === "--new-repo-url") {
      if (next) parsed.newRepoUrl = next;
      index += 1;
    } else if (arg === "--old-label") {
      parsed.oldLabel = next ?? parsed.oldLabel;
      index += 1;
    } else if (arg === "--new-label") {
      parsed.newLabel = next ?? parsed.newLabel;
      index += 1;
    } else if (arg === "--testimonial-status") {
      parsed.testimonialStatus = next ?? parsed.testimonialStatus;
      index += 1;
    } else if (arg === "--visibility") {
      parsed.visibility = next === "public" ? "public" : "draft";
      index += 1;
    } else if (arg && !arg.startsWith("-")) {
      parsed.slug = arg;
    }
  }
  parsed.slug = slugify(parsed.slug);
  return parsed;
}

function slugify(input: string) {
  return (
    input
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 80) || "demo"
  );
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
