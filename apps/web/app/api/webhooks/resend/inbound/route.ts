import { NextResponse, type NextRequest } from "next/server";

import { verifyHmacSignature } from "@/lib/auth/webhook-signature";
import { attachInboundEmail } from "@/lib/crm/email";
import { logger } from "@/lib/logger";

export async function POST(request: NextRequest) {
  // PLAN.md §9.7 — verify the inbound HMAC before touching the CRM.
  const raw = await request.text();
  const signature = request.headers.get("resend-signature") ?? request.headers.get("x-resend-signature");
  const verified = await verifyHmacSignature({
    payload: raw,
    signature,
    secret: process.env.RESEND_WEBHOOK_SECRET,
  });
  if (!verified) {
    logger.warn("[webhook/resend] rejected", { reason: "invalid_signature" });
    return NextResponse.json({ error: "invalid_signature" }, { status: 401 });
  }
  let payload: Record<string, unknown>;
  try {
    payload = JSON.parse(raw) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }
  const from = stringValue(payload.from) ?? stringValue(payload.fromAddress);
  const to = stringValue(payload.to) ?? stringValue(payload.toAddress) ?? "hello@combatconversions.online";
  const subject = stringValue(payload.subject) ?? "(no subject)";
  const body = stringValue(payload.text) ?? stringValue(payload.body) ?? "";
  const bodyHtml = stringValue(payload.html) ?? stringValue(payload.bodyHtml);
  const messageId = stringValue(payload.message_id) ?? stringValue(payload.messageId);
  const inReplyTo = stringValue(payload.in_reply_to) ?? stringValue(payload.inReplyTo);

  if (!from || !body) {
    return NextResponse.json({ error: "invalid_payload" }, { status: 400 });
  }

  try {
    const result = await attachInboundEmail({
      fromAddress: from,
      toAddress: to,
      subject,
      body,
      ...(bodyHtml ? { bodyHtml } : {}),
      ...(messageId ? { messageId } : {}),
      ...(inReplyTo ? { inReplyTo } : {}),
    });
    return NextResponse.json({ ok: true, ...result });
  } catch (error) {
    const message = error instanceof Error ? error.message : "inbound_failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

function stringValue(value: unknown): string | undefined {
  return typeof value === "string" && value.length > 0 ? value : undefined;
}
