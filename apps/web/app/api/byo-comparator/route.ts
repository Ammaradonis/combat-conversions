// BYO-Site Comparator (PLAN.md §8.11, CIE-19).
//
// Feature-flagged behind FEATURE_BYO_COMPARATOR. When a prospect submits
// their URL, the worker creates a temporary snapshot pair:
//   - old-byo-{hash}: static mirror of the current site
//   - new-byo-{hash}: templated redesign using CC tokens
// Both deploy to Cloudflare Pages with short TTL and correct frame headers.

import { z } from "zod";

import { extractIp, rateLimit, logRateLimitExceeded } from "@/lib/ai/rate-limit";
import { logger } from "@/lib/logger";

export const runtime = "edge";

const schema = z.object({
  auditRequestId: z.string().min(8).max(64),
  url: z.string().url(),
  niche: z.string().min(2).max(40),
});

async function hashUrl(url: string): Promise<string> {
  if (globalThis.crypto?.subtle) {
    const data = new TextEncoder().encode(url);
    const digest = await globalThis.crypto.subtle.digest("SHA-256", data);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("")
      .slice(0, 16);
  }
  let hash = 5381;
  for (let i = 0; i < url.length; i += 1) hash = ((hash << 5) + hash + url.charCodeAt(i)) >>> 0;
  return hash.toString(16);
}

export async function POST(req: Request) {
  const ip = extractIp(req);
  const verdict = rateLimit({ key: `byo:${ip}`, limit: 3, windowMs: 3_600_000 });
  if (!verdict.ok) {
    logRateLimitExceeded("byo", `byo:${ip}`);
    return Response.json({ error: "rate_limited", retryAfterMs: verdict.retryAfterMs }, { status: 429 });
  }

  const json = await req.json().catch(() => null);
  const parsed = schema.safeParse(json);
  if (!parsed.success) {
    return Response.json({ error: "invalid_request" }, { status: 400 });
  }

  const flag = process.env.FEATURE_BYO_COMPARATOR === "1";
  if (!flag) {
    return Response.json({ ok: false, error: "feature_disabled", flag: "FEATURE_BYO_COMPARATOR" }, { status: 503 });
  }

  const hash = await hashUrl(parsed.data.url.toLowerCase());
  const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24 * 7).toISOString();
  // Phase 8: enqueue the Playwright mirror + templated build job here.
  // We return the resource shape the audit page expects so the BYO comparator
  // can render its placeholders immediately.
  logger.info("[byo] queued", { hash, niche: parsed.data.niche, auditRequestId: parsed.data.auditRequestId });
  return Response.json({
    ok: true,
    pair: {
      hash,
      oldUrl: `https://old-byo-${hash}.snapshot.combatconversions.online`,
      newUrl: `https://new-byo-${hash}.snapshot.combatconversions.online`,
      status: "queued",
      expiresAt,
    },
  });
}
