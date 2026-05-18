// Live Audit Beacon install endpoint (PLAN.md §8.11, CIE-24).
//
// POST /api/beacon/install — provisions a beacon for the given site URL.
// Returns the one-line script tag the academy adds to their site.
// Installing the beacon adds +40 lead score points.

import { z } from "zod";

import { extractIp, rateLimit, logRateLimitExceeded } from "@/lib/ai/rate-limit";
import { logger } from "@/lib/logger";

export const runtime = "edge";

const schema = z.object({
  siteUrl: z.string().url(),
  leadId: z.string().min(8).optional(),
  auditRequestId: z.string().min(8).optional(),
});

async function shortHash(input: string): Promise<string> {
  if (globalThis.crypto?.subtle) {
    const data = new TextEncoder().encode(input);
    const digest = await globalThis.crypto.subtle.digest("SHA-256", data);
    return Array.from(new Uint8Array(digest))
      .slice(0, 8)
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }
  let hash = 5381;
  for (let i = 0; i < input.length; i += 1) hash = ((hash << 5) + hash + input.charCodeAt(i)) >>> 0;
  return hash.toString(16);
}

export async function POST(req: Request) {
  const ip = extractIp(req);
  const verdict = rateLimit({ key: `beacon:${ip}`, limit: 6, windowMs: 60_000 });
  if (!verdict.ok) {
    logRateLimitExceeded("beacon", `beacon:${ip}`);
    return Response.json({ error: "rate_limited", retryAfterMs: verdict.retryAfterMs }, { status: 429 });
  }

  const json = await req.json().catch(() => null);
  const parsed = schema.safeParse(json);
  if (!parsed.success) {
    return Response.json({ error: "invalid_request" }, { status: 400 });
  }

  const installToken = `${await shortHash(parsed.data.siteUrl)}-${Date.now().toString(36)}`;
  const installTokenHash = await shortHash(installToken);
  const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24 * 14).toISOString();
  const scriptSrc = `https://beacon.combatconversions.com/b.js`;
  const snippet = `<script async src="${scriptSrc}" data-token="${installToken}"></script>`;

  logger.info("[beacon] installed", {
    siteUrl: parsed.data.siteUrl,
    installTokenHash,
    leadId: parsed.data.leadId ?? null,
    auditRequestId: parsed.data.auditRequestId ?? null,
    scoreBoostApplied: 40,
  });

  return Response.json({
    ok: true,
    installToken,
    installTokenHash,
    snippet,
    expiresAt,
    scoreBoost: 40,
    privacy: {
      keystrokeLogging: false,
      sessionReplay: false,
      crossSiteIdentityGraph: false,
      uninstall: "Remove the <script> tag from your site or visit beacon.combatconversions.com/uninstall.",
    },
  });
}
