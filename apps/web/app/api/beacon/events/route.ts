// Live Audit Beacon event ingest (PLAN.md §8.11, CIE-24).
//
// The one-line beacon script pings this endpoint with Core Web Vitals,
// scroll depth, CTA clicks, and route changes. We accept either single
// events or a batched array per page-hide flush.

import { z } from "zod";

import { extractIp, rateLimit, logRateLimitExceeded } from "@/lib/ai/rate-limit";
import { logger } from "@/lib/logger";

export const runtime = "edge";

const eventSchema = z.object({
  installToken: z.string().min(8).max(128),
  sessionId: z.string().min(8).max(64),
  eventName: z.enum([
    "page_view",
    "web_vital",
    "cta_click",
    "scroll_depth",
    "exit_intent",
    "route_change",
  ]),
  pagePath: z.string().max(400).optional(),
  data: z.record(z.unknown()).optional(),
});

const payloadSchema = z.union([eventSchema, z.array(eventSchema).max(50)]);

export async function POST(req: Request) {
  const ip = extractIp(req);
  const verdict = rateLimit({ key: `beacon:events:${ip}`, limit: 120, windowMs: 60_000 });
  if (!verdict.ok) {
    logRateLimitExceeded("beacon-events", `beacon:events:${ip}`);
    return Response.json({ error: "rate_limited", retryAfterMs: verdict.retryAfterMs }, { status: 429 });
  }
  const json = await req.json().catch(() => null);
  const parsed = payloadSchema.safeParse(json);
  if (!parsed.success) {
    return Response.json({ error: "invalid_request" }, { status: 400 });
  }
  const events = Array.isArray(parsed.data) ? parsed.data : [parsed.data];
  // Production path: INSERT INTO beacon_events / beacon_sessions and let the
  // daily Worker roll them up. We log + ack so the script is testable today.
  logger.info("[beacon] events received", { count: events.length });
  return Response.json({ ok: true, accepted: events.length });
}
