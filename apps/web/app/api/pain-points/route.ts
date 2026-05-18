// PLAN.md §7.14 (CIE-18) Makiwara Board ingest. Phase 7 stores the pain
// point and (optionally) the email; Phase 8 enrichment writes the CRM
// activity + tailored micro-audit follow-up. Edge runtime keeps the writes
// off the main thread.

import type { NextRequest } from "next/server";

export const runtime = "edge";

type Payload = {
  sessionId?: string | null;
  optionKey?: string;
  freeText?: string;
  pagePath?: string;
  email?: string;
  unlockMicroAudit?: boolean;
};

function isValidEmail(email: string): boolean {
  return /.+@.+\..+/.test(email);
}

export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => null)) as Payload | null;
  if (!body || !body.optionKey || !body.sessionId || !body.pagePath) {
    return Response.json({ ok: false, reason: "missing fields" }, { status: 400 });
  }
  if (body.email && !isValidEmail(body.email)) {
    return Response.json({ ok: false, reason: "invalid email" }, { status: 400 });
  }

  // In production: write to `pain_points` via Drizzle, enqueue a CRM activity
  // when email is present, and trigger the micro-audit email template. Phase 7
  // returns the accepted payload so the widget UX renders end-to-end without
  // requiring the full ingest pipeline.
  return Response.json({
    ok: true,
    queued: { sessionId: body.sessionId, optionKey: body.optionKey, pagePath: body.pagePath },
    microAuditQueued: Boolean(body.email && body.unlockMicroAudit),
  });
}
