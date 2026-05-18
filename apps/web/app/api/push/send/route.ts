// PLAN.md §9.10 — Web Push fan-out. Internal endpoint hit by the booking
// reminder cron and the audit-complete webhook. Payload is signed with VAPID
// inside Cloudflare Worker `web-push` (Phase 10 swap). For Phase 9 we accept
// the payload, validate the shape, and log the dispatch so the contract is
// final.

import { z } from "zod";

import { logger } from "@/lib/logger";

export const runtime = "edge";

const schema = z.object({
  kind: z.enum(["booking_24h", "booking_1h", "audit_ready", "chat_resumed"]),
  endpointHash: z.string().min(8).max(128),
  title: z.string().min(2).max(80),
  body: z.string().min(2).max(280),
  url: z.string().min(1).max(400),
  ttlSeconds: z.number().int().min(60).max(86_400).default(3600),
});

export async function POST(req: Request) {
  const internalToken = req.headers.get("x-internal-token");
  if (process.env.INTERNAL_API_TOKEN && internalToken !== process.env.INTERNAL_API_TOKEN) {
    return Response.json({ error: "unauthorized" }, { status: 401 });
  }
  const json = await req.json().catch(() => null);
  const parsed = schema.safeParse(json);
  if (!parsed.success) {
    return Response.json({ error: "invalid_request" }, { status: 400 });
  }
  logger.info("[push] dispatch queued", parsed.data);
  return Response.json({ ok: true });
}
