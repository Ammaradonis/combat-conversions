// PLAN.md §9.7 — GitHub webhook (release deploys, repo dispatch). Verifies
// the X-Hub-Signature-256 header with timing-safe HMAC before doing anything.

import { verifyHmacSignature } from "@/lib/auth/webhook-signature";
import { logger } from "@/lib/logger";

export const runtime = "edge";

export async function POST(req: Request) {
  const start = Date.now();
  const signature = req.headers.get("x-hub-signature-256");
  const payload = await req.text();
  const ok = await verifyHmacSignature({
    payload,
    signature,
    secret: process.env.GITHUB_WEBHOOK_SECRET,
  });
  const elapsed = Date.now() - start;
  if (!ok) {
    logger.warn("[webhook/github] rejected", { elapsed });
    return Response.json({ error: "invalid_signature" }, { status: 401 });
  }
  let json: Record<string, unknown> | null = null;
  try {
    json = JSON.parse(payload);
  } catch {
    return Response.json({ error: "invalid_json" }, { status: 400 });
  }
  const event = req.headers.get("x-github-event") ?? "unknown";
  logger.info("[webhook/github] accepted", { event, elapsed });
  // Phase 9: route to the appropriate handler. We acknowledge here so we never
  // hold the connection open longer than necessary.
  return Response.json({ ok: true, event, payloadKeys: json ? Object.keys(json) : [] });
}
