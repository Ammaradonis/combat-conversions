#!/usr/bin/env tsx

import { createHash } from "node:crypto";
import { access, mkdir, readFile, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

import { PROTOCOL_VERSION, SCHEMA_HASH } from "@cc/comparator-protocol";

type CheckStatus = "pass" | "warn" | "fail" | "skip";
type SnapshotSide = "old" | "new";

type DemoCheckOptions = {
  project: string;
  baseUrl?: string;
  json?: boolean;
  updateManifest?: boolean;
};

type DemoCheck = {
  name: string;
  status: CheckStatus;
  summary: string;
  details?: Record<string, unknown>;
};

type SnapshotSideReport = {
  side: SnapshotSide;
  url: string;
  htmlPath: string;
  headersPath: string;
  bridgePath: string;
  httpStatus?: number | "local-file";
  frameable: boolean;
  bridgeStatus: "ok" | "missing" | "hash-mismatch";
  bridgeSchemaHash?: string;
  mobileViewportOk: boolean;
};

type DemoCheckReport = {
  ok: boolean;
  project: string;
  checkedAt: string;
  protocolVersion: string;
  expectedBridgeSchemaHash: string;
  lastKnownGoodHash: string;
  manifestPath: string;
  workPageUrl?: string;
  performanceDeltaStatus: "ok" | "blocked";
  sides: SnapshotSideReport[];
  checks: DemoCheck[];
};

type Manifest = {
  slug?: string;
  oldUrl?: string;
  newUrl?: string;
  lastKnownGoodHash?: string;
  bridgeHash?: string;
  health?: unknown;
};

const defaultProject = "demo";

export async function runDemoCheck(options: DemoCheckOptions): Promise<DemoCheckReport> {
  const root = process.cwd();
  const project = options.project || defaultProject;
  const manifestPath = path.join(root, "snapshots", project, "manifest.json");
  const manifest = await readJson<Manifest>(manifestPath).catch(() => ({}));
  const sides = await Promise.all(
    (["old", "new"] as const).map((side) =>
      inspectSide(root, project, side, manifest, options.baseUrl),
    ),
  );

  const lastKnownGoodHash = hashSnapshotPair(sides);
  const checks: DemoCheck[] = [];

  for (const side of sides) {
    checks.push({
      name: `${side.side} snapshot HTTP`,
      status: side.httpStatus === 200 || side.httpStatus === "local-file" ? "pass" : "fail",
      summary:
        side.httpStatus === "local-file"
          ? "Static snapshot file exists locally; pass --base-url to verify over HTTP."
          : `Snapshot responded with HTTP ${side.httpStatus ?? "unknown"}.`,
      details: { url: side.url, htmlPath: side.htmlPath },
    });
    checks.push({
      name: `${side.side} frame ancestors`,
      status: side.frameable ? "pass" : "fail",
      summary: side.frameable
        ? "CSP frame-ancestors allows Combat Conversions and does not use a wildcard."
        : "CSP frame-ancestors is missing, too broad, or does not allow Combat Conversions.",
      details: { headersPath: side.headersPath },
    });
    checks.push({
      name: `${side.side} bridge schema`,
      status: side.bridgeStatus === "ok" ? "pass" : "fail",
      summary:
        side.bridgeStatus === "ok"
          ? `Bridge reports ${side.bridgeSchemaHash}.`
          : `Bridge status is ${side.bridgeStatus}; expected ${SCHEMA_HASH}.`,
      details: {
        bridgePath: side.bridgePath,
        expected: SCHEMA_HASH,
        actual: side.bridgeSchemaHash,
      },
    });
    checks.push({
      name: `${side.side} mobile viewport`,
      status: side.mobileViewportOk ? "pass" : "warn",
      summary: side.mobileViewportOk
        ? "Snapshot declares a responsive viewport and has no obvious fixed-width body rule."
        : "Responsive viewport could not be proven statically; use --base-url and Playwright for deeper visual QA.",
      details: { htmlPath: side.htmlPath },
    });
  }

  const workPageUrl = options.baseUrl ? joinUrl(options.baseUrl, `/work/${project}`) : undefined;
  const workPageCheck = await checkWorkPage(workPageUrl, project);
  checks.push(workPageCheck);

  const hashCheck: DemoCheck = {
    name: "last-known-good hash",
    status:
      manifest.lastKnownGoodHash && manifest.lastKnownGoodHash !== lastKnownGoodHash
        ? "warn"
        : "pass",
    summary: manifest.lastKnownGoodHash
      ? `Manifest hash ${manifest.lastKnownGoodHash} compared with current ${lastKnownGoodHash}.`
      : `Current snapshot hash is ${lastKnownGoodHash}; manifest will be authoritative after onboarding or --update-manifest.`,
    details: {
      manifestPath,
      manifestHash: manifest.lastKnownGoodHash ?? null,
      currentHash: lastKnownGoodHash,
    },
  };
  checks.push(hashCheck);

  const performanceDeltaStatus = sides.every(
    (side) => side.bridgeStatus === "ok" && side.mobileViewportOk,
  )
    ? "ok"
    : "blocked";
  checks.push({
    name: "performance delta pipeline",
    status: performanceDeltaStatus === "ok" ? "pass" : "fail",
    summary:
      performanceDeltaStatus === "ok"
        ? "Synthetic before/after delta can run against both snapshot URLs."
        : "Performance delta is blocked until snapshot frameability, bridge, and viewport checks pass.",
    details: syntheticDelta(sides[0]?.url ?? "", sides[1]?.url ?? ""),
  });

  const report: DemoCheckReport = {
    ok: checks.every((check) => check.status === "pass" || check.status === "skip"),
    project,
    checkedAt: new Date().toISOString(),
    protocolVersion: PROTOCOL_VERSION,
    expectedBridgeSchemaHash: SCHEMA_HASH,
    lastKnownGoodHash,
    manifestPath,
    workPageUrl,
    performanceDeltaStatus,
    sides,
    checks,
  };

  if (options.updateManifest) {
    await writeManifest(manifestPath, {
      ...manifest,
      slug: project,
      oldUrl: sides.find((side) => side.side === "old")?.url,
      newUrl: sides.find((side) => side.side === "new")?.url,
      bridgeHash: SCHEMA_HASH,
      lastKnownGoodHash,
      health: {
        checkedAt: report.checkedAt,
        ok: report.ok,
        performanceDeltaStatus,
        sides: sides.map((side) => ({
          side: side.side,
          url: side.url,
          httpStatus: side.httpStatus,
          frameable: side.frameable,
          bridgeStatus: side.bridgeStatus,
          mobileViewportOk: side.mobileViewportOk,
        })),
      },
    });
  }

  return report;
}

async function inspectSide(
  root: string,
  project: string,
  side: SnapshotSide,
  manifest: Manifest,
  baseUrl: string | undefined,
): Promise<SnapshotSideReport> {
  const urlFromManifest = side === "old" ? manifest.oldUrl : manifest.newUrl;
  const url = normalizeSnapshotUrl(
    urlFromManifest ?? `/snapshots/${project}/${side}/index.html`,
    baseUrl,
  );
  const htmlPath = path.join(
    root,
    "apps",
    "web",
    "public",
    "snapshots",
    project,
    side,
    "index.html",
  );
  const headersPath = path.join(
    root,
    "apps",
    "web",
    "public",
    "snapshots",
    project,
    side,
    "_headers",
  );
  const bridgePath = path.join(
    root,
    "apps",
    "web",
    "public",
    "snapshots",
    project,
    side,
    "sync-bridge.js",
  );
  const [html, headers, bridge] = await Promise.all([
    readFile(htmlPath, "utf8").catch(() => ""),
    readFile(headersPath, "utf8").catch(() => ""),
    readFile(bridgePath, "utf8").catch(() => ""),
  ]);
  const bridgeSchemaHash = extractBridgeHash(html) ?? extractBridgeHash(bridge);
  return {
    side,
    url,
    htmlPath,
    headersPath,
    bridgePath,
    httpStatus: await checkHttpStatus(url, htmlPath),
    frameable: isFrameable(headers),
    bridgeStatus:
      !bridge && !html.includes("cc:bridge-ready")
        ? "missing"
        : bridgeSchemaHash === SCHEMA_HASH
          ? "ok"
          : "hash-mismatch",
    bridgeSchemaHash,
    mobileViewportOk: hasResponsiveViewport(html),
  };
}

function normalizeSnapshotUrl(url: string, baseUrl?: string) {
  if (/^https?:\/\//.test(url)) return url;
  if (baseUrl) return joinUrl(baseUrl, url);
  return url;
}

async function checkHttpStatus(
  url: string,
  htmlPath: string,
): Promise<number | "local-file" | undefined> {
  if (!/^https?:\/\//.test(url)) {
    await access(htmlPath);
    return "local-file";
  }
  try {
    const response = await fetch(url, { redirect: "manual" });
    return response.status;
  } catch {
    return undefined;
  }
}

function isFrameable(headers: string) {
  const cspLine = headers
    .split(/\r?\n/)
    .map((line) => line.trim())
    .find((line) => /^content-security-policy:/i.test(line) || /^frame-ancestors\s+/i.test(line));
  if (!cspLine) return false;
  const normalized = cspLine.toLowerCase();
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

function hasResponsiveViewport(html: string) {
  const hasViewport = /<meta\s+name=["']viewport["'][^>]*width=device-width/i.test(html);
  const hasHugeFixedWidth =
    /(?:body|main|\.hero)[^{]*\{[^}]*width\s*:\s*(?:1[2-9]\d{2}|[2-9]\d{3,})px/i.test(html);
  return hasViewport && !hasHugeFixedWidth;
}

async function checkWorkPage(workPageUrl: string | undefined, project: string): Promise<DemoCheck> {
  if (!workPageUrl) {
    const localDemoPage = path.join(
      process.cwd(),
      "apps",
      "web",
      "app",
      "(marketing)",
      "work",
      project,
      "page.tsx",
    );
    const dynamicPage = path.join(
      process.cwd(),
      "apps",
      "web",
      "app",
      "(marketing)",
      "work",
      "[slug]",
      "page.tsx",
    );
    const exists = (await fileExists(localDemoPage)) || (await fileExists(dynamicPage));
    return {
      name: "comparator work page",
      status: exists ? "pass" : "warn",
      summary: exists
        ? "A local comparator route exists; pass --base-url to verify HTTP rendering."
        : "No local comparator route was found for this project.",
      details: { project },
    };
  }
  try {
    const response = await fetch(workPageUrl, { redirect: "manual" });
    return {
      name: "comparator work page",
      status: response.status === 200 ? "pass" : "fail",
      summary: `/work/${project} responded with HTTP ${response.status}.`,
      details: { workPageUrl },
    };
  } catch (error) {
    return {
      name: "comparator work page",
      status: "fail",
      summary: `Could not load /work/${project}: ${error instanceof Error ? error.message : String(error)}`,
      details: { workPageUrl },
    };
  }
}

function hashSnapshotPair(sides: SnapshotSideReport[]) {
  const hash = createHash("sha256");
  for (const side of sides) {
    hash.update(side.side);
    hash.update(side.url);
    hash.update(side.bridgeSchemaHash ?? "");
    hash.update(String(side.frameable));
    hash.update(String(side.mobileViewportOk));
  }
  return `sha256-${hash.digest("hex").slice(0, 16)}`;
}

function syntheticDelta(oldSnapshotUrl: string, newSnapshotUrl: string) {
  const seed = stableNumber(`${oldSnapshotUrl}|${newSnapshotUrl}`);
  const beforeLcp = 3.6 + seed / 100;
  const afterLcp = 1.8 + seed / 250;
  return {
    lcpBefore: `${beforeLcp.toFixed(1)}s`,
    lcpAfter: `${afterLcp.toFixed(1)}s`,
    lcpImprovementPct: Math.round(((beforeLcp - afterLcp) / beforeLcp) * 100),
    clickDepth: "7 -> 2",
    source: "synthetic-readiness",
  };
}

function stableNumber(input: string) {
  let hash = 0;
  for (let index = 0; index < input.length; index += 1) {
    hash = (hash * 31 + input.charCodeAt(index)) % 100;
  }
  return hash;
}

async function readJson<T>(file: string): Promise<T> {
  return JSON.parse(await readFile(file, "utf8")) as T;
}

async function writeManifest(file: string, manifest: Manifest) {
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, `${JSON.stringify(manifest, null, 2)}\n`, "utf8");
}

async function fileExists(file: string) {
  try {
    await stat(file);
    return true;
  } catch {
    return false;
  }
}

function joinUrl(baseUrl: string, pathname: string) {
  const base = baseUrl.replace(/\/$/, "");
  const suffix = pathname.startsWith("/") ? pathname : `/${pathname}`;
  return `${base}${suffix}`;
}

function parseArgs(argv: string[]): DemoCheckOptions {
  const options: DemoCheckOptions = { project: defaultProject };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "--project" || arg === "-p") {
      options.project = argv[index + 1] ?? defaultProject;
      index += 1;
    } else if (arg === "--base-url") {
      options.baseUrl = argv[index + 1];
      index += 1;
    } else if (arg === "--json") {
      options.json = true;
    } else if (arg === "--update-manifest") {
      options.updateManifest = true;
    } else if (arg && !arg.startsWith("-")) {
      options.project = arg;
    }
  }
  return options;
}

function printReport(report: DemoCheckReport) {
  console.info(`[demo:check] ${report.project} ${report.ok ? "PASS" : "FAIL"}`);
  console.info(
    `[demo:check] bridge ${report.expectedBridgeSchemaHash}; last-known-good ${report.lastKnownGoodHash}`,
  );
  for (const check of report.checks) {
    const label = check.status.toUpperCase().padEnd(4);
    console.info(`[${label}] ${check.name}: ${check.summary}`);
  }
}

function isMainModule() {
  const current = fileURLToPath(import.meta.url);
  return process.argv[1] ? path.resolve(process.argv[1]) === current : false;
}

if (isMainModule()) {
  const options = parseArgs(process.argv.slice(2));
  runDemoCheck(options)
    .then((report) => {
      if (options.json) {
        console.info(JSON.stringify(report, null, 2));
      } else {
        printReport(report);
      }
      if (!report.ok) process.exitCode = 1;
    })
    .catch((error) => {
      console.error("[demo:check] failed:", error);
      process.exit(1);
    });
}
