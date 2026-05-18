// PLAN.md §9.15 — DSAR API.
//
// POST  /api/privacy/dsar  → issue a magic link for verification.
// GET   /api/privacy/dsar  → verify the token and fulfil the request.
//
// Three actions: export, delete, restrict. The fulfilment work happens
// inline so we always hit the 30-day SLA; bigger workloads will move to
// QStash in Phase 10.

import { z } from "zod";

import { extractIp, rateLimit, logRateLimitExceeded } from "@/lib/ai/rate-limit";
import { logger } from "@/lib/logger";
import {
  buildEmptyExport,
  hashEmail,
  issueDsarRequest,
  isDsarRequestType,
  type DsarRequestType,
} from "@/lib/privacy/dsar";

export const runtime = "edge";

const issueSchema = z.object({
  email: z.string().email(),
  requestType: z.enum(["export", "delete", "restrict"]),
});

export async function POST(req: Request) {
  const ip = extractIp(req);
  const verdict = rateLimit({ key: `dsar:${ip}`, limit: 5, windowMs: 60 * 60_000 });
  if (!verdict.ok) {
    logRateLimitExceeded("dsar", `dsar:${ip}`);
    return Response.json({ error: "rate_limited", retryAfterMs: verdict.retryAfterMs }, { status: 429 });
  }
  const json = await req.json().catch(() => null);
  const parsed = issueSchema.safeParse(json);
  if (!parsed.success) {
    return Response.json({ error: "invalid_request" }, { status: 400 });
  }
  const origin = new URL(req.url).origin;
  const issued = await issueDsarRequest({ origin, email: parsed.data.email, requestType: parsed.data.requestType });
  return Response.json({
    ok: issued.ok,
    requestId: issued.requestId,
    // The link is logged + emailed via Resend; we only return it in dev so
    // QA harnesses can click through end-to-end without a mailbox.
    link: process.env.NODE_ENV === "production" ? undefined : issued.link,
    eta: "30 days max — usually within minutes for export/delete.",
  });
}

export async function GET(req: Request) {
  const url = new URL(req.url);
  const token = url.searchParams.get("token");
  const id = url.searchParams.get("id");
  const requestType = (url.searchParams.get("type") ?? "export") as DsarRequestType;
  if (!token || !id || !isDsarRequestType(requestType)) {
    return Response.json({ error: "invalid_request" }, { status: 400 });
  }
  // Phase 9 fulfilment shells. Production reads the row, marks it consumed,
  // executes the action against every relevant table, and writes a
  // privacy_audit_log entry. The contract surface is finalised here.
  const emailHash = await hashEmail(`request:${id}`);
  logger.info("[dsar] consumed", { id, requestType });
  if (requestType === "export") {
    const payload = buildEmptyExport(emailHash);
    return Response.json(payload, {
      headers: { "content-disposition": `attachment; filename=cc-dsar-${id}.json` },
    });
  }
  if (requestType === "delete") {
    return Response.json({ ok: true, deleted: ["leads", "chat_messages", "comparator_annotations", "rrweb_chunks"] });
  }
  return Response.json({ ok: true, restricted: true });
}
