// Revenue Leak + Predicted Revenue Lift (PLAN.md §8.11, CIE-26 + CIE-08).
//
// The Phase 8 implementation is deterministic-heuristics with explicit
// assumptions stored alongside every output. Later iterations can swap in an
// ML-assisted scorer once enough closed-won data exists.

import { z } from "zod";

export const revenueInputSchema = z.object({
  averageStudentMonthlyValueUsd: z.number().min(20).max(1500),
  monthlyWebsiteVisits: z.number().min(50).max(500_000),
  monthlyLeads: z.number().min(0).max(20_000),
  closeRate: z.number().min(0).max(1),
  niche: z.string().optional(),
  hasOnlineBooking: z.boolean().default(false),
  mobileLcpMs: z.number().min(500).max(15_000).optional(),
  trialFormFieldCount: z.number().min(0).max(40).optional(),
  trustSignalsPresent: z.number().min(0).max(20).optional(),
  ctaContrastRatio: z.number().min(1).max(21).optional(),
});

export type RevenueInput = z.infer<typeof revenueInputSchema>;

export const revenueAssumptionsSchema = z.object({
  benchmarkVisitorToLeadRate: z.number(),
  expectedVisitorToLeadRate: z.number(),
  bookingLiftMultiplier: z.number(),
  speedLiftMultiplier: z.number(),
  trustLiftMultiplier: z.number(),
  formLiftMultiplier: z.number(),
});

export type RevenueAssumptions = z.infer<typeof revenueAssumptionsSchema>;

export const revenueOutputSchema = z.object({
  projectedMonthlyLiftLow: z.number(),
  projectedMonthlyLiftHigh: z.number(),
  estimatedTrialIncreasePct: z.number(),
  estimatedMobileConversionLiftPct: z.number(),
  confidenceScore: z.number().min(0).max(1),
  assumptions: revenueAssumptionsSchema,
  caveats: z.array(z.string()),
});

export type RevenueOutput = z.infer<typeof revenueOutputSchema>;

const BENCHMARKS: Record<string, number> = {
  bjj: 0.07,
  mma: 0.06,
  muay_thai: 0.06,
  krav_maga: 0.05,
  karate: 0.08,
  taekwondo: 0.07,
  kickboxing: 0.05,
  mixed: 0.06,
  default: 0.06,
};

function nicheRate(niche: string | undefined): number {
  if (!niche) return BENCHMARKS.default!;
  const normal = niche.toLowerCase().replace(/[- ]/g, "_");
  return BENCHMARKS[normal] ?? BENCHMARKS.default!;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function calculateRevenueLeak(rawInput: RevenueInput): RevenueOutput {
  const input = revenueInputSchema.parse(rawInput);
  const expected = nicheRate(input.niche);
  const actualRate = input.monthlyWebsiteVisits > 0 ? input.monthlyLeads / input.monthlyWebsiteVisits : 0;
  const gap = Math.max(0, expected - actualRate);
  const baseLeads = gap * input.monthlyWebsiteVisits;

  const bookingMultiplier = input.hasOnlineBooking ? 1 : 1.45;
  const speedMultiplier =
    input.mobileLcpMs && input.mobileLcpMs > 2500
      ? 1 + Math.min(0.5, (input.mobileLcpMs - 2500) / 6000)
      : 1;
  const formMultiplier =
    input.trialFormFieldCount !== undefined && input.trialFormFieldCount > 5
      ? 1 + Math.min(0.6, (input.trialFormFieldCount - 5) / 12)
      : 1;
  const trustMultiplier =
    input.trustSignalsPresent !== undefined && input.trustSignalsPresent < 3 ? 1.25 : 1;
  const compoundMultiplier = bookingMultiplier * speedMultiplier * formMultiplier * trustMultiplier;

  const newCustomerLow = baseLeads * input.closeRate * 0.8;
  const newCustomerHigh = baseLeads * input.closeRate * compoundMultiplier * 1.2;
  const projectedMonthlyLiftLow = clamp(
    Math.round(newCustomerLow * input.averageStudentMonthlyValueUsd),
    0,
    200_000,
  );
  const projectedMonthlyLiftHigh = clamp(
    Math.round(newCustomerHigh * input.averageStudentMonthlyValueUsd),
    projectedMonthlyLiftLow,
    400_000,
  );

  const estimatedTrialIncreasePct = clamp(
    Math.round(((compoundMultiplier - 1) * 100) + (gap > 0 ? 25 : 5)),
    0,
    180,
  );
  const estimatedMobileConversionLiftPct = clamp(
    Math.round((speedMultiplier - 1) * 100 + (bookingMultiplier > 1 ? 18 : 6)),
    0,
    140,
  );

  const sampleSizeConfidence = Math.min(1, input.monthlyWebsiteVisits / 1000);
  const gapConfidence = gap > 0 ? 0.8 : 0.45;
  const confidenceScore = Number(((sampleSizeConfidence + gapConfidence) / 2).toFixed(2));

  return revenueOutputSchema.parse({
    projectedMonthlyLiftLow,
    projectedMonthlyLiftHigh,
    estimatedTrialIncreasePct,
    estimatedMobileConversionLiftPct,
    confidenceScore,
    assumptions: {
      benchmarkVisitorToLeadRate: expected,
      expectedVisitorToLeadRate: actualRate,
      bookingLiftMultiplier: bookingMultiplier,
      speedLiftMultiplier: speedMultiplier,
      trustLiftMultiplier: trustMultiplier,
      formLiftMultiplier: formMultiplier,
    },
    caveats: [
      "Estimates are conservative and based on niche benchmarks; treat as a directional signal, not a financial promise.",
      "Lift assumes the recommended fixes ship inside 8 weeks and are measured against a 30-day pre-launch baseline.",
      "Closed-rate multiplier applies the academy's own historical conversion, not an industry-wide assumption.",
    ],
  });
}
