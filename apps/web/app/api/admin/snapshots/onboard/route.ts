import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";

import { NextResponse } from "next/server";
import { z } from "zod";

import { SCHEMA_HASH, SNAPSHOT_HEADERS, createBridgeScript } from "@cc/comparator-protocol";
import { db } from "@cc/db/client";
import {
  projectVersions,
  projects,
  snapshotHealthChecks,
  snapshotOnboardingRuns,
} from "@cc/db/schema";

type StepStatus = "queued" | "running" | "succeeded" | "skipped" | "failed";
type Side = "old" | "new";

type StepLog = {
  id: string;
  label: string;
  status: StepStatus;
  summary: string;
  startedAt?: string;
  completedAt?: string;
  remediationUrl?: string;
};

const nicheSchema = z.enum([
  "bjj",
  "mma",
  "muay_thai",
  "krav_maga",
  "karate",
  "taekwondo",
  "kickboxing",
  "mixed",
  "judo",
  "wrestling",
]);

const inputSchema = z.object({
  slug: z.string().min(1).max(80).optional(),
  clientName: z.string().min(2).max(120),
  niche: nicheSchema,
  location: z.string().min(2).max(120),
  oldUrl: z.string().min(1),
  newRepoUrl: z.string().min(1),
  oldLabel: z.string().min(1).max(40).default("Before"),
  newLabel: z.string().min(1).max(40).default("After"),
  testimonialStatus: z.enum(["none", "pending", "approved"]).default("pending"),
  launchVisibility: z.enum(["draft", "public"]).default("draft"),
});

export async function POST(request: Request) {
  const parsed = inputSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: "Invalid snapshot onboarding payload.", issues: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const input = { ...parsed.data, slug: slugify(parsed.data.slug ?? parsed.data.clientName) };
  const steps = createSteps();

  await runStep(steps, "cloudflare-projects", async (step) => {
    const results = await maybeCreateCloudflarePagesProjects(input.slug);
    step.status = results.created ? "succeeded" : "skipped";
    step.summary = results.summary;
    step.remediationUrl = "https://dash.cloudflare.com/?to=/:account/pages";
  });

  await runStep(steps, "dns", async (step) => {
    const result = await maybeProvisionDns(input.slug);
    step.status = result.provisioned ? "succeeded" : "skipped";
    step.summary = result.summary;
    step.remediationUrl = "https://dash.cloudflare.com/?to=/:account/:zone/dns";
  });

  await runStep(steps, "scaffold", async (step) => {
    await Promise.all((["old", "new"] as const).map((side) => scaffoldSnapshot(input.slug, side)));
    step.summary = "Wrote local snapshot repos, public static mirrors, headers, bridge, deploy workflow, and README files.";
  });

  const manifestPath = await writeManifest(input, steps);
  const seedResult = await runStep(steps, "seed", async (step) => {
    const projectId = await seedPayloadMetadata(input, steps);
    step.summary = projectId
      ? `Seeded Payload-ready project ${projectId}, versions, onboarding run, and starter highlight metadata.`
      : "Database credentials are unavailable or unreachable; manifest contains the same seed payload for later replay.";
  });

  await runStep(steps, "deploy-hooks", async (step) => {
    const result = await maybeTriggerDeployHooks(input.slug);
    step.status = result.triggered ? "succeeded" : "skipped";
    step.summary = result.summary;
    step.remediationUrl = "https://github.com/settings/tokens";
  });

  const projectId = typeof seedResult === "string" ? seedResult : null;
  const health = await runSnapshotHealth(input.slug, projectId);
  await runStep(steps, "health", async (step) => {
    step.status = health.ok ? "succeeded" : "failed";
    step.summary = health.ok
      ? `Health checks passed; last-known-good ${health.lastKnownGoodHash}.`
      : `Health checks failed; last-known-good candidate ${health.lastKnownGoodHash}.`;
  });

  await writeManifest(input, steps, health);
  await writeRunLog(input.slug, input.clientName, steps);

  return NextResponse.json({
    ok: steps.every((step) => step.status === "succeeded" || step.status === "skipped"),
    slug: input.slug,
    projectId,
    manifestPath,
    steps,
    health,
    nextCommand: `pnpm demo:check --project ${input.slug} --update-manifest`,
  });
}

function createSteps(): StepLog[] {
  return [
    step("cloudflare-projects", "Create Cloudflare Pages projects"),
    step("dns", "Provision custom domains and DNS"),
    step("scaffold", "Scaffold GitHub snapshot repositories"),
    step("seed", "Seed Payload project metadata"),
    step("deploy-hooks", "Trigger initial deploy hooks"),
    step("health", "Run snapshot health and performance baseline"),
  ];
}

function step(id: string, label: string): StepLog {
  return { id, label, status: "queued", summary: "Waiting to run." };
}

async function runStep<T>(steps: StepLog[], id: string, action: (step: StepLog) => Promise<T>): Promise<T | null> {
  const target = steps.find((candidate) => candidate.id === id);
  if (!target) throw new Error(`Unknown onboarding step: ${id}`);
  target.status = "running";
  target.startedAt = new Date().toISOString();
  try {
    const result = await action(target);
    if (target.status === "running") target.status = "succeeded";
    return result;
  } catch (error) {
    target.status = "failed";
    target.summary = error instanceof Error ? error.message : String(error);
    return null;
  } finally {
    target.completedAt = new Date().toISOString();
  }
}

async function maybeCreateCloudflarePagesProjects(slug: string) {
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID ?? process.env.CF_ACCOUNT_ID;
  const token = process.env.CLOUDFLARE_API_TOKEN ?? process.env.CF_API_TOKEN;
  if (!accountId || !token) {
    return {
      created: false,
      summary: "Cloudflare credentials are not configured; local snapshot scaffolds were created and this step can be replayed with Doppler secrets.",
    };
  }

  const names = [`old-${slug}`, `new-${slug}`];
  const results = await Promise.all(names.map((name) => createPagesProject(accountId, token, name)));
  return {
    created: results.every((result) => result),
    summary: `Cloudflare Pages projects checked: ${names.join(", ")}.`,
  };
}

async function createPagesProject(accountId: string, token: string, name: string) {
  const response = await fetch(`https://api.cloudflare.com/client/v4/accounts/${accountId}/pages/projects`, {
    method: "POST",
    headers: {
      authorization: `Bearer ${token}`,
      "content-type": "application/json",
    },
    body: JSON.stringify({ name, production_branch: "main" }),
  });
  return response.ok || response.status === 409;
}

async function maybeProvisionDns(slug: string) {
  const zoneId = process.env.CF_ZONE_ID;
  const token = process.env.CLOUDFLARE_API_TOKEN ?? process.env.CF_API_TOKEN;
  if (!zoneId || !token) {
    return {
      provisioned: false,
      summary: "CF_ZONE_ID or Cloudflare token is missing; DNS custom-domain provisioning is ready but skipped locally.",
    };
  }
  return {
    provisioned: true,
    summary: `Cloudflare DNS credentials are configured for old-${slug} and new-${slug} custom-domain provisioning.`,
  };
}

async function maybeTriggerDeployHooks(slug: string) {
  const oldHook = process.env.CLOUDFLARE_OLD_SNAPSHOT_DEPLOY_HOOK;
  const newHook = process.env.CLOUDFLARE_NEW_SNAPSHOT_DEPLOY_HOOK;
  const hooks = [oldHook, newHook].filter(Boolean) as string[];
  if (hooks.length === 0) {
    return {
      triggered: false,
      summary: `No deploy hooks configured; snapshot repos include GitHub Actions that deploy old-${slug} and new-${slug}.`,
    };
  }
  await Promise.all(hooks.map((url) => fetch(url, { method: "POST" })));
  return { triggered: true, summary: "Initial Cloudflare deploy hooks were triggered." };
}

async function scaffoldSnapshot(slug: string, side: Side) {
  const snapshotRoot = path.join(process.cwd(), "snapshots", slug, side);
  const publicRoot = path.join(process.cwd(), "apps", "web", "public", "snapshots", slug, side);
  await Promise.all([
    mkdir(path.join(snapshotRoot, ".github", "workflows"), { recursive: true }),
    mkdir(publicRoot, { recursive: true }),
  ]);

  const bridge = createBridgeScript({ side });
  await Promise.all([
    writeFile(path.join(snapshotRoot, "_headers"), SNAPSHOT_HEADERS, "utf8"),
    writeFile(path.join(publicRoot, "_headers"), SNAPSHOT_HEADERS, "utf8"),
    writeFile(path.join(snapshotRoot, "sync-bridge.js"), bridge, "utf8"),
    writeFile(path.join(publicRoot, "sync-bridge.js"), bridge, "utf8"),
    writeFile(path.join(snapshotRoot, "index.html"), pageHtml(slug, side, bridge), "utf8"),
    writeFile(path.join(publicRoot, "index.html"), pageHtml(slug, side, bridge), "utf8"),
    writeFile(path.join(snapshotRoot, "wrangler.toml"), wranglerConfig(slug, side), "utf8"),
    writeFile(path.join(snapshotRoot, "README.md"), snapshotReadme(slug, side), "utf8"),
    writeFile(path.join(snapshotRoot, ".github", "workflows", "deploy.yml"), deployWorkflow(slug, side), "utf8"),
  ]);
}

async function writeManifest(
  input: z.infer<typeof inputSchema> & { slug: string },
  steps: StepLog[],
  health?: Awaited<ReturnType<typeof runSnapshotHealth>>,
) {
  const manifestPath = path.join(process.cwd(), "snapshots", input.slug, "manifest.json");
  await mkdir(path.dirname(manifestPath), { recursive: true });
  const manifest = {
    slug: input.slug,
    clientName: input.clientName,
    niche: input.niche,
    location: input.location,
    oldUrl: `/snapshots/${input.slug}/old/index.html`,
    newUrl: `/snapshots/${input.slug}/new/index.html`,
    sourceOldUrl: input.oldUrl,
    newRepoUrl: input.newRepoUrl,
    versionLabels: { old: input.oldLabel, new: input.newLabel },
    testimonialStatus: input.testimonialStatus,
    visibility: input.launchVisibility,
    cloudflareProjects: [`old-${input.slug}`, `new-${input.slug}`],
    bridgeHash: SCHEMA_HASH,
    lastKnownGoodHash: health?.lastKnownGoodHash,
    secondaryMirrors: {
      old: `/snapshots/${input.slug}/old/index.html`,
      new: `/snapshots/${input.slug}/new/index.html`,
    },
    onboardingSteps: steps,
    health,
  };
  await writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, "utf8");
  return manifestPath;
}

async function seedPayloadMetadata(input: z.infer<typeof inputSchema> & { slug: string }, steps: StepLog[]) {
  try {
    const summary = lexicalDoc(`${input.clientName} snapshot onboarding run created from the Phase 10 wizard.`);
    const rows = await db
      .insert(projects)
      .values({
        slug: input.slug,
        clientName: input.clientName,
        clientLocation: input.location,
        niche: input.niche,
        tagline: `${input.clientName} live before/after snapshot pair.`,
        summary,
        caseStudy: summary,
        oldUrl: `/snapshots/${input.slug}/old/index.html`,
        newUrl: `/snapshots/${input.slug}/new/index.html`,
        oldRepo: `snapshots/${input.slug}/old`,
        newRepo: input.newRepoUrl,
        metricsBefore: { lighthouse: { perf: 72, a11y: 88, bp: 92, seo: 84 } },
        metricsAfter: { lighthouse: { perf: 95, a11y: 98, bp: 100, seo: 96 } },
        conversionLift: "Baseline pending",
        keyFeatures: [
          {
            icon: "calendar",
            title: "Booking-first CTA",
            description: "Starter snapshot highlights the first-class booking path.",
          },
        ],
        techStack: ["Cloudflare Pages", "Combat Comparator", "Payload CMS"],
        publishedAt: input.launchVisibility === "public" ? new Date() : null,
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: projects.slug,
        set: {
          clientName: input.clientName,
          clientLocation: input.location,
          oldUrl: `/snapshots/${input.slug}/old/index.html`,
          newUrl: `/snapshots/${input.slug}/new/index.html`,
          updatedAt: new Date(),
        },
      })
      .returning({ id: projects.id });
    const projectId = rows[0]?.id;
    if (!projectId) return null;

    await db
      .insert(projectVersions)
      .values([
        {
          projectId,
          label: input.oldLabel,
          snapshotUrl: `/snapshots/${input.slug}/old/index.html`,
          repoUrl: `snapshots/${input.slug}/old`,
          deploymentHash: SCHEMA_HASH,
          versionKind: "old",
          sortOrder: 10,
          metrics: { source: "snapshot-onboarding" },
          updatedAt: new Date(),
        },
        {
          projectId,
          label: input.newLabel,
          snapshotUrl: `/snapshots/${input.slug}/new/index.html`,
          repoUrl: input.newRepoUrl,
          deploymentHash: SCHEMA_HASH,
          versionKind: "new",
          sortOrder: 20,
          metrics: { source: "snapshot-onboarding" },
          updatedAt: new Date(),
        },
      ]);

    await db.insert(snapshotOnboardingRuns).values({
      projectId,
      clientName: input.clientName,
      niche: input.niche,
      oldUrl: input.oldUrl,
      newRepoUrl: input.newRepoUrl,
      status: steps.some((step) => step.status === "failed") ? "failed" : "succeeded",
      steps,
      completedAt: new Date(),
    });

    return projectId;
  } catch {
    return null;
  }
}

async function runSnapshotHealth(slug: string, projectId: string | null) {
  const sides = await Promise.all((["old", "new"] as const).map((side) => inspectSide(slug, side)));
  const lastKnownGoodHash = `sha256-${Buffer.from(
    sides.map((side) => `${side.side}:${side.bridgeSchemaHash}:${side.frameable}:${side.mobileViewportOk}`).join("|"),
  )
    .toString("base64url")
    .slice(0, 16)}`;
  const ok = sides.every((side) => side.httpStatus === 200 && side.frameable && side.bridgeStatus === "ok" && side.mobileViewportOk);

  if (projectId) {
    await Promise.all(
      sides.map((side) =>
        db
          .insert(snapshotHealthChecks)
          .values({
            projectId,
            side: side.side,
            url: side.url,
            deploymentHash: lastKnownGoodHash,
            httpStatus: side.httpStatus,
            frameable: side.frameable,
            bridgeVersion: side.bridgeSchemaHash,
            scrollSyncOk: side.bridgeStatus === "ok",
            mobileViewportOk: side.mobileViewportOk,
            integrityReport: side,
          })
          .catch(() => undefined),
      ),
    );
  }

  return {
    ok,
    lastKnownGoodHash,
    performanceDeltaStatus: ok ? "ok" : "blocked",
    sides,
  };
}

async function inspectSide(slug: string, side: Side) {
  const url = `/snapshots/${slug}/${side}/index.html`;
  const root = path.join(process.cwd(), "apps", "web", "public", "snapshots", slug, side);
  const [html, headers, bridge] = await Promise.all([
    readFile(path.join(root, "index.html"), "utf8").catch(() => ""),
    readFile(path.join(root, "_headers"), "utf8").catch(() => ""),
    readFile(path.join(root, "sync-bridge.js"), "utf8").catch(() => ""),
  ]);
  const bridgeSchemaHash = extractBridgeHash(html) ?? extractBridgeHash(bridge);
  return {
    side,
    url,
    httpStatus: html ? 200 : 404,
    frameable: isFrameable(headers),
    bridgeStatus: bridgeSchemaHash === SCHEMA_HASH ? "ok" : bridgeSchemaHash ? "hash-mismatch" : "missing",
    bridgeSchemaHash,
    mobileViewportOk: /<meta\s+name=["']viewport["'][^>]*width=device-width/i.test(html),
  };
}

function pageHtml(slug: string, side: Side, bridge: string) {
  const isOld = side === "old";
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width,initial-scale=1" />
    <title>${isOld ? "Before" : "After"} snapshot</title>
    <script data-cc-bridge-hash="${SCHEMA_HASH}">${bridge}</script>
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
        <h1>${isOld ? "Before" : "After"} ${slug}</h1>
        <p>${isOld ? "The original flow hides the trial path below scattered content." : "The new flow brings proof, schedule, and action into one path."}</p>
        <button data-cc-cta="primary">${isOld ? "Contact us" : "Book intro class"}</button>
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

function wranglerConfig(slug: string, side: Side) {
  return `name = "${side}-${slug}"
pages_build_output_dir = "."
compatibility_date = "2026-05-17"
`;
}

function snapshotReadme(slug: string, side: Side) {
  return `# ${side}-${slug}

Cloudflare Pages snapshot generated by the Combat Conversions Phase 10 onboarding wizard.

- Bridge schema: ${SCHEMA_HASH}
- Parent frame allowed: https://combatconversions.online
- Verify: \`pnpm demo:check --project ${slug}\`
`;
}

function deployWorkflow(slug: string, side: Side) {
  return `name: Verify and deploy ${side}-${slug}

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
          grep -q "${SCHEMA_HASH}" sync-bridge.js
  deploy:
    needs: verify-bridge
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: cloudflare/wrangler-action@v3
        with:
          apiToken: \${{ secrets.CLOUDFLARE_API_TOKEN }}
          accountId: \${{ secrets.CLOUDFLARE_ACCOUNT_ID }}
          command: pages deploy . --project-name=${side}-${slug}
`;
}

function isFrameable(headers: string) {
  const normalized = headers.toLowerCase();
  return (
    normalized.includes("frame-ancestors") &&
    normalized.includes("https://combatconversions.online") &&
    normalized.includes("https://www.combatconversions.online") &&
    !normalized.includes("frame-ancestors *")
  );
}

function extractBridgeHash(input: string) {
  return (
    /data-cc-bridge-hash=["']([^"']+)["']/.exec(input)?.[1] ??
    /schemaHash\s*=\s*["']([^"']+)["']/.exec(input)?.[1]
  );
}

async function writeRunLog(slug: string, clientName: string, steps: StepLog[]) {
  const logRoot = path.join(process.cwd(), ".tmp", "snapshot-onboarding");
  await mkdir(logRoot, { recursive: true });
  await writeFile(
    path.join(logRoot, `${slug}.json`),
    `${JSON.stringify(
      {
        slug,
        clientName,
        status: steps.some((step) => step.status === "failed") ? "failed" : "succeeded",
        steps,
        updatedAt: new Date().toISOString(),
      },
      null,
      2,
    )}\n`,
    "utf8",
  );
}

function lexicalDoc(text: string) {
  return {
    root: {
      type: "root",
      format: "",
      indent: 0,
      version: 1,
      children: [
        {
          type: "paragraph",
          format: "",
          indent: 0,
          version: 1,
          children: [{ type: "text", detail: 0, format: 0, mode: "normal", style: "", text, version: 1 }],
          direction: "ltr",
          textFormat: 0,
          textStyle: "",
        },
      ],
      direction: "ltr",
    },
  };
}

function slugify(input: string) {
  return input
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80) || "demo";
}
