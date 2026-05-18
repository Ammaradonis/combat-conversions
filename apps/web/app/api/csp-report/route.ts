// PLAN.md §9.13 — CSP violation report sink. We accept both the legacy
// `application/csp-report` and the newer `application/reports+json` shapes.
// Reports land in the app logger so the report-only soak (week 1) surfaces
// real-traffic violations before we flip to enforce.

import { logger } from "@/lib/logger";

export const runtime = "edge";

type ReportItem = {
  "csp-report"?: Record<string, unknown>;
  type?: string;
  body?: Record<string, unknown>;
};

export async function POST(req: Request) {
  let payload: ReportItem | ReportItem[] | null = null;
  try {
    payload = (await req.json()) as ReportItem | ReportItem[];
  } catch {
    return new Response(null, { status: 204 });
  }
  const items = Array.isArray(payload) ? payload : [payload];
  for (const item of items) {
    const report = item["csp-report"] ?? item.body ?? item;
    logger.warn("[csp] violation", report as Record<string, unknown>);
  }
  return new Response(null, { status: 204 });
}
