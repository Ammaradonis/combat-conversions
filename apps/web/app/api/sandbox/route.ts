// Simulation Sandbox (PLAN.md §8.11, CIE-12).
//
// POST creates a sandbox session and returns ≥ 2 variant ideas for a qualified
// prospect. Variants are scoped components (hero angle, CTA hierarchy, etc.) —
// not arbitrary site generation. Each variant lands on a Cloudflare Pages
// preview URL with a short TTL once published.

import { z } from "zod";

import { calculateRevenueLeak } from "@cc/ai/revenue";

import { extractIp, rateLimit, logRateLimitExceeded } from "@/lib/ai/rate-limit";
import { logger } from "@/lib/logger";

export const runtime = "edge";

const createSchema = z.object({
  auditRequestId: z.string().min(8).max(64),
  niche: z.string().min(2).max(40),
  preferredAngles: z.array(z.string()).max(6).optional(),
});

const recordSchema = z.object({
  sandboxId: z.string().min(4).max(64),
  variantId: z.string().min(2).max(64),
  preferenceWeight: z.number().min(-1).max(1).default(1),
  notes: z.string().max(400).optional(),
});

type Variant = {
  id: string;
  label: string;
  description: string;
  primarySlot: "hero" | "schedule" | "offer" | "cta";
  estimatedImpact: {
    trialIncreasePct: number;
    monthlyLiftLowUsd: number;
    monthlyLiftHighUsd: number;
  };
};

const VARIANT_LIBRARY: Record<string, Variant[]> = {
  bjj: [
    {
      id: "kids-fundamentals-hero",
      label: "Kids-class focused hero",
      description: "Switch the hero to a Mon/Wed kids fundamentals trial with parent reassurance copy.",
      primarySlot: "hero",
      estimatedImpact: { trialIncreasePct: 28, monthlyLiftLowUsd: 1200, monthlyLiftHighUsd: 3800 },
    },
    {
      id: "lineage-trust-rail",
      label: "Lineage in the trust slot",
      description: "Pull the IBJJF lineage badge + black belt promotion record above the CTA.",
      primarySlot: "cta",
      estimatedImpact: { trialIncreasePct: 14, monthlyLiftLowUsd: 600, monthlyLiftHighUsd: 1900 },
    },
    {
      id: "2-tap-booking",
      label: "Two-tap mobile booking",
      description: "Replace the embedded form with Combat Calendar inline 2-tap flow.",
      primarySlot: "offer",
      estimatedImpact: { trialIncreasePct: 35, monthlyLiftLowUsd: 1800, monthlyLiftHighUsd: 4400 },
    },
  ],
  mma: [
    {
      id: "single-funnel-hero",
      label: "Single beginner funnel",
      description: "Replace the five-program hero with a single 'Try MMA' CTA and three sibling rails.",
      primarySlot: "hero",
      estimatedImpact: { trialIncreasePct: 31, monthlyLiftLowUsd: 1500, monthlyLiftHighUsd: 4200 },
    },
    {
      id: "fight-team-credibility",
      label: "Fight team in credibility slot",
      description: "Move the fight team record into the credibility row, not the hero.",
      primarySlot: "cta",
      estimatedImpact: { trialIncreasePct: 10, monthlyLiftLowUsd: 400, monthlyLiftHighUsd: 1500 },
    },
  ],
  default: [
    {
      id: "beginner-first-hero",
      label: "Beginner-first hero",
      description: "Shift the hero into 'Your first class' framing with explicit safety + onboarding signals.",
      primarySlot: "hero",
      estimatedImpact: { trialIncreasePct: 22, monthlyLiftLowUsd: 900, monthlyLiftHighUsd: 2900 },
    },
    {
      id: "schedule-by-level",
      label: "Schedule by experience level",
      description: "Group the schedule by beginner / intermediate / advanced instead of by day.",
      primarySlot: "schedule",
      estimatedImpact: { trialIncreasePct: 14, monthlyLiftLowUsd: 500, monthlyLiftHighUsd: 1800 },
    },
  ],
};

function variantsFor(niche: string, preferred?: string[]): Variant[] {
  const normal = niche.toLowerCase().replace(/[- ]/g, "_");
  const pool = VARIANT_LIBRARY[normal] ?? VARIANT_LIBRARY.default!;
  if (!preferred || preferred.length === 0) return pool.slice(0, 3);
  const matches = pool.filter((variant) => preferred.some((angle) => variant.id.includes(angle)));
  return matches.length >= 2 ? matches : pool.slice(0, 3);
}

export async function POST(req: Request) {
  const ip = extractIp(req);
  const verdict = rateLimit({ key: `sandbox:${ip}`, limit: 6, windowMs: 60_000 });
  if (!verdict.ok) {
    logRateLimitExceeded("sandbox", `sandbox:${ip}`);
    return Response.json({ error: "rate_limited", retryAfterMs: verdict.retryAfterMs }, { status: 429 });
  }

  const json = await req.json().catch(() => null);
  const url = new URL(req.url);
  const isRecord = url.searchParams.get("action") === "record";

  if (isRecord) {
    const parsed = recordSchema.safeParse(json);
    if (!parsed.success) {
      return Response.json({ ok: false, error: "invalid_request" }, { status: 400 });
    }
    logger.info("[sandbox] preference recorded", parsed.data);
    return Response.json({ ok: true, recorded: parsed.data });
  }

  const parsed = createSchema.safeParse(json);
  if (!parsed.success) {
    return Response.json({ ok: false, error: "invalid_request" }, { status: 400 });
  }
  const variants = variantsFor(parsed.data.niche, parsed.data.preferredAngles);
  const revenue = calculateRevenueLeak({
    averageStudentMonthlyValueUsd: 180,
    monthlyWebsiteVisits: 1200,
    monthlyLeads: 24,
    closeRate: 0.35,
    niche: parsed.data.niche,
    hasOnlineBooking: false,
    mobileLcpMs: 3200,
    trialFormFieldCount: 9,
    trustSignalsPresent: 1,
  });
  const sandboxId = `${parsed.data.auditRequestId.slice(0, 12)}-${Date.now().toString(36)}`;
  return Response.json({
    ok: true,
    sandboxId,
    variants,
    revenueModel: revenue,
    expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7).toISOString(),
  });
}
