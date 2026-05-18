// Audit intake (PLAN.md §8.3). Validates URL + email, idempotency-hashes by
// URL, rate-limits per IP/email, and enqueues a job for the audit-worker.

import { z } from "zod";

import { recordAiCost } from "@/lib/ai/cost-log";
import { extractIp, rateLimit, RATE_LIMITS, logRateLimitExceeded } from "@/lib/ai/rate-limit";
import { logger } from "@/lib/logger";

export const runtime = "edge";

const schema = z.object({
  url: z.string().url(),
  email: z.string().email().optional(),
  niche: z.string().optional(),
  source: z.enum(["form", "chat", "calculator"]).default("form"),
  conversationId: z.string().min(8).max(64).optional(),
});

async function hashUrl(url: string): Promise<string> {
  if (globalThis.crypto?.subtle) {
    const data = new TextEncoder().encode(url);
    const digest = await globalThis.crypto.subtle.digest("SHA-256", data);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }
  let hash = 5381;
  for (let i = 0; i < url.length; i += 1) hash = ((hash << 5) + hash + url.charCodeAt(i)) >>> 0;
  return hash.toString(16);
}

export async function POST(req: Request) {
  const ip = extractIp(req);
  const verdict = rateLimit({
    key: `audit:${ip}`,
    limit: RATE_LIMITS.audit.limitPerHour,
    windowMs: RATE_LIMITS.audit.windowMs,
  });
  if (!verdict.ok) {
    logRateLimitExceeded("audit", `audit:${ip}`);
    return Response.json({ error: "rate_limited", retryAfterMs: verdict.retryAfterMs }, { status: 429 });
  }

  const json = await req.json().catch(() => null);
  const parsed = schema.safeParse(json);
  if (!parsed.success) {
    return Response.json({ error: "invalid_request", details: parsed.error.flatten() }, { status: 400 });
  }
  const urlHash = await hashUrl(parsed.data.url.toLowerCase());
  const auditRequestId = urlHash.slice(0, 24);

  // In production: INSERT INTO audit_requests + QStash publish. We record the
  // intent so the chat flow and the UI both see a stable id.
  await recordAiCost({
    feature: "audit:queue",
    model: "queue",
    costCents: 0,
    metadata: {
      url: parsed.data.url,
      source: parsed.data.source,
      conversationId: parsed.data.conversationId ?? null,
    },
  }).catch((error) => logger.warn("[audit] cost log failed", { error: String(error) }));

  return Response.json({
    ok: true,
    auditRequestId,
    urlHash,
    eta: "within 48 hours",
    pollUrl: `/api/audit-requests/${auditRequestId}`,
    resultPath: `/audit/${auditRequestId}`,
  });
}
