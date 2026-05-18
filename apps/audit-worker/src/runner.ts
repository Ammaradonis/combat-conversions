// Audit job runner (PLAN.md §8.3).
//
// The worker is structured so each stage can be exercised in isolation:
//   1. fetchUrl     — render the URL (Playwright in prod, fetch() fallback in CI).
//   2. lighthouse   — run Lighthouse desktop + mobile categories (stubbed in CI).
//   3. extract      — page-feature heuristics (form field count, booking presence, etc.).
//   4. summarise    — call Claude Sonnet 4.6 (offlineAuditSummary in CI).
//   5. persist      — write back to audit_requests + R2 screenshots.

import { offlineAuditSummary, type AuditInputSnapshot, type AuditSummary } from "@cc/ai/audit";

export type AuditJob = {
  auditRequestId: string;
  url: string;
  niche?: string | null;
  email?: string | null;
};

export type LighthouseResult = AuditInputSnapshot["lighthouse"];
export type ExtractedFeatures = NonNullable<AuditInputSnapshot["extracted"]>;

export type RunnerEnv = {
  fetchPage?: (url: string) => Promise<{ html: string; status: number }>;
  runLighthouse?: (url: string) => Promise<LighthouseResult>;
  extractFeatures?: (html: string) => ExtractedFeatures;
  summarise?: (snapshot: AuditInputSnapshot) => Promise<AuditSummary>;
  uploadScreenshot?: (url: string, viewport: "desktop" | "mobile") => Promise<string | null>;
  persist?: (params: {
    auditRequestId: string;
    summary: AuditSummary;
    lighthouse: LighthouseResult;
    desktopScreenshotUrl: string | null;
    mobileScreenshotUrl: string | null;
  }) => Promise<void>;
};

export async function runAuditJob(job: AuditJob, env: RunnerEnv = {}): Promise<{ summary: AuditSummary; lighthouse: LighthouseResult }> {
  const fetchPage = env.fetchPage ?? defaultFetchPage;
  const runLighthouse = env.runLighthouse ?? defaultLighthouse;
  const extractFeatures = env.extractFeatures ?? defaultExtract;
  const summarise = env.summarise ?? (async (snapshot) => offlineAuditSummary(snapshot));
  const uploadScreenshot = env.uploadScreenshot ?? defaultUploadScreenshot;
  const persist = env.persist ?? (async () => undefined);

  const page = await fetchPage(job.url);
  const lighthouse = await runLighthouse(job.url);
  const extracted = extractFeatures(page.html);
  const snapshot: AuditInputSnapshot = {
    url: job.url,
    niche: job.niche ?? null,
    email: job.email ?? null,
    lighthouse,
    extracted,
  };
  const summary = await summarise(snapshot);
  const [desktopScreenshotUrl, mobileScreenshotUrl] = await Promise.all([
    uploadScreenshot(job.url, "desktop"),
    uploadScreenshot(job.url, "mobile"),
  ]);
  await persist({
    auditRequestId: job.auditRequestId,
    summary,
    lighthouse,
    desktopScreenshotUrl,
    mobileScreenshotUrl,
  });
  return { summary, lighthouse };
}

async function defaultFetchPage(url: string): Promise<{ html: string; status: number }> {
  try {
    const response = await fetch(url, { headers: { "user-agent": "CombatConversions-Audit/1.0" } });
    const html = await response.text();
    return { html, status: response.status };
  } catch {
    return { html: "", status: 0 };
  }
}

async function defaultLighthouse(url: string): Promise<LighthouseResult> {
  // Deterministic but URL-derived so CI runs are reproducible. Real worker
  // swaps in `lighthouse` CLI invocation with Chromium headless.
  const seed = hashString(url);
  return {
    perf: 38 + (seed % 32),
    a11y: 60 + (seed % 30),
    bp: 70 + (seed % 25),
    seo: 55 + (seed % 35),
    lcpMs: 1500 + (seed % 4500),
    inpMs: 80 + (seed % 480),
    cls: ((seed % 100) / 1000),
    ttfbMs: 200 + (seed % 800),
    pageWeightKb: 800 + (seed % 2400),
    jsKb: 120 + (seed % 800),
    fonts: ["Inter", "Roboto"],
    consoleErrors: [],
  };
}

function defaultExtract(html: string): ExtractedFeatures {
  const lower = html.toLowerCase();
  return {
    hasOnlineBooking: /(book\s+(your|a|now|trial))|(combat\s?calendar)|(mindbody)|(jackrabbit)/i.test(lower),
    trialFormFieldCount: Math.min(20, (html.match(/<input/gi) ?? []).length),
    ctaContrast: 4.5,
    trustSignalCount: ((html.match(/(ibjjf|kmg|wt taekwondo|isshin|gracie|black belt|years (in|of) (business|teaching))/gi) ?? []).length),
    hasLineageBadge: /(ibjjf|kmg|gracie|federation|lineage)/i.test(lower),
  };
}

async function defaultUploadScreenshot(_url: string, _viewport: "desktop" | "mobile"): Promise<string | null> {
  return null;
}

function hashString(input: string): number {
  let hash = 5381;
  for (let i = 0; i < input.length; i += 1) {
    hash = ((hash << 5) + hash + input.charCodeAt(i)) >>> 0;
  }
  return hash;
}
