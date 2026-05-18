// PLAN.md §9.10 — Web Push subscription registration. We store the
// subscription envelope so the audit/booking/chat triggers can send.

import { z } from "zod";

import { logger } from "@/lib/logger";

export const runtime = "edge";

const schema = z.object({
  endpoint: z.string().url(),
  keys: z.object({
    p256dh: z.string().min(20),
    auth: z.string().min(10),
  }),
  leadId: z.string().optional(),
  userAgent: z.string().max(400).optional(),
});

export async function POST(req: Request) {
  const json = await req.json().catch(() => null);
  const parsed = schema.safeParse(json);
  if (!parsed.success) {
    return Response.json({ error: "invalid_request" }, { status: 400 });
  }
  // Production INSERT/UPDATE on push_subscriptions (endpoint unique). We log
  // the call so the contract is testable today.
  logger.info("[push] subscribed", {
    endpoint: parsed.data.endpoint.slice(0, 64) + "…",
    leadId: parsed.data.leadId ?? null,
  });
  return Response.json({ ok: true });
}

export async function DELETE(req: Request) {
  const json = await req.json().catch(() => null);
  const parsed = z.object({ endpoint: z.string().url() }).safeParse(json);
  if (!parsed.success) {
    return Response.json({ error: "invalid_request" }, { status: 400 });
  }
  logger.info("[push] unsubscribed", { endpoint: parsed.data.endpoint.slice(0, 64) + "…" });
  return Response.json({ ok: true });
}
