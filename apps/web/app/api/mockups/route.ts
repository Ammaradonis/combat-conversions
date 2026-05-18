// Generative mockup endpoint (PLAN.md §8.5). Feature-flagged behind
// FEATURE_MOCKUPS=1. When the flag is off (default) we return a deterministic
// SVG placeholder that uses brand tokens — so the audit page can still render
// a teaser image, just not a generative one.

import { z } from "zod";

import { recordAiCost } from "@/lib/ai/cost-log";
import { extractIp, rateLimit, RATE_LIMITS, logRateLimitExceeded } from "@/lib/ai/rate-limit";
import { logger } from "@/lib/logger";

export const runtime = "edge";

const schema = z.object({
  auditRequestId: z.string().min(8).max(64),
  niche: z.string().min(2).max(40),
  idea: z.string().min(8).max(240),
});

function placeholderSvg(idea: string, niche: string): string {
  const accent = "#1a57ff";
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#fafaf7"/>
      <stop offset="100%" stop-color="#e7eafd"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#g)"/>
  <text x="64" y="120" font-family="system-ui" font-size="22" fill="#5a5a60" letter-spacing="4">COMBAT CONVERSIONS</text>
  <text x="64" y="220" font-family="system-ui" font-size="64" font-weight="700" fill="#0e0e10">${niche.toUpperCase()} mockup</text>
  <text x="64" y="280" font-family="system-ui" font-size="28" fill="#5a5a60">${idea}</text>
  <rect x="64" y="380" width="280" height="64" rx="12" fill="${accent}"/>
  <text x="204" y="420" text-anchor="middle" font-family="system-ui" font-size="20" font-weight="600" fill="#fafaf7">Book my free trial</text>
</svg>`;
}

export async function POST(req: Request) {
  const ip = extractIp(req);
  const verdict = rateLimit({ key: `mockups:${ip}`, limit: 6, windowMs: 60_000 });
  if (!verdict.ok) {
    logRateLimitExceeded("mockups", `mockups:${ip}`);
    return Response.json({ error: "rate_limited", retryAfterMs: verdict.retryAfterMs }, { status: 429 });
  }

  const json = await req.json().catch(() => null);
  const parsed = schema.safeParse(json);
  if (!parsed.success) {
    return Response.json({ error: "invalid_request" }, { status: 400 });
  }

  const flag = process.env.FEATURE_MOCKUPS === "1";
  if (!flag) {
    const svg = placeholderSvg(parsed.data.idea, parsed.data.niche);
    const dataUrl = `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
    await recordAiCost({
      feature: "mockup:placeholder",
      model: "svg-fallback",
      costCents: 0,
      auditRequestId: parsed.data.auditRequestId,
      metadata: { niche: parsed.data.niche },
    });
    return Response.json({ ok: true, provider: "placeholder", imageUrl: dataUrl });
  }

  const provider = process.env.MOCKUP_PROVIDER ?? "dalle3";
  logger.info("[mockup] live provider invocation deferred to Phase 8 wiring", {
    provider,
    auditRequestId: parsed.data.auditRequestId,
  });
  return Response.json({ ok: false, error: "mockup_provider_unavailable" }, { status: 503 });
}
