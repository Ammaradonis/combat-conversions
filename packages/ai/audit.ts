// AI audit structured-output schema and prompt builder (PLAN.md §8.3).
//
// The audit-worker calls Claude Sonnet 4.6 with `streamObject` against this
// schema. Keeping it in @cc/ai means promptfoo can regression-test the same
// shape from CI without booting the worker.

import { z } from "zod";

export const auditSummarySchema = z.object({
  scoreSummary: z.object({
    perf: z.number().min(0).max(100),
    a11y: z.number().min(0).max(100),
    bp: z.number().min(0).max(100),
    seo: z.number().min(0).max(100),
  }),
  overallGrade: z.enum(["A", "B", "C", "D", "F"]),
  top5Issues: z
    .array(
      z.object({
        title: z.string().min(4),
        severity: z.enum(["low", "medium", "high", "critical"]),
        impact: z.string().min(8),
        fix: z.string().min(8),
      }),
    )
    .min(1)
    .max(5),
  nicheRecommendations: z.array(z.string().min(8)).min(1).max(8),
  estimatedRevampLift: z.object({
    conversion: z.string(),
    performance: z.string(),
    a11y: z.string(),
  }),
  dojoPulse: z.object({
    score: z.number().min(0).max(100),
    components: z.record(z.number().min(0).max(100)),
  }),
  predictedRevenueLift: z.object({
    low: z.string(),
    high: z.string(),
    confidence: z.number().min(0).max(1),
  }),
  similarProjectIds: z.array(z.string()).max(3),
  mockupIdeas: z.array(z.string().min(8)).max(3),
});

export type AuditSummary = z.infer<typeof auditSummarySchema>;

export type AuditInputSnapshot = {
  url: string;
  niche?: string | null;
  email?: string | null;
  lighthouse: {
    perf: number;
    a11y: number;
    bp: number;
    seo: number;
    lcpMs?: number;
    inpMs?: number;
    cls?: number;
    ttfbMs?: number;
    pageWeightKb?: number;
    jsKb?: number;
    fonts?: string[];
    consoleErrors?: string[];
  };
  extracted?: {
    hasOnlineBooking?: boolean;
    trialFormFieldCount?: number;
    ctaContrast?: number;
    trustSignalCount?: number;
    hasLineageBadge?: boolean;
  };
};

export function buildAuditPrompt(snapshot: AuditInputSnapshot): string {
  return [
    "You are running a website audit for a martial-arts academy.",
    `URL: ${snapshot.url}`,
    snapshot.niche ? `Niche: ${snapshot.niche}` : "Niche: unknown",
    `Lighthouse: perf=${snapshot.lighthouse.perf}, a11y=${snapshot.lighthouse.a11y}, bp=${snapshot.lighthouse.bp}, seo=${snapshot.lighthouse.seo}`,
    snapshot.lighthouse.lcpMs ? `Mobile LCP: ${snapshot.lighthouse.lcpMs}ms` : "",
    snapshot.lighthouse.inpMs ? `INP: ${snapshot.lighthouse.inpMs}ms` : "",
    snapshot.extracted
      ? `Trial form fields: ${snapshot.extracted.trialFormFieldCount ?? "?"} | Online booking: ${snapshot.extracted.hasOnlineBooking ?? "?"} | Trust signals: ${snapshot.extracted.trustSignalCount ?? "?"}`
      : "",
    "",
    "Return a structured AuditSummary that ranks the top 5 fixes by lift-per-implementation-hour.",
    "Each fix needs a quantified expected lift and a concrete implementation note.",
    "Bias recommendations toward the specific niche (e.g., kids-class belt-path clarity for karate, beginner-friendliness for Muay Thai).",
    "Predict revenue lift conservatively. Show confidence in [0, 1].",
    "Pick at most 3 mockupIdeas — short noun phrases the image generator can render (e.g., 'hero with belt-progression timeline').",
  ]
    .filter(Boolean)
    .join("\n");
}

// Deterministic offline scoring (used when ANTHROPIC_API_KEY is missing).
export function offlineAuditSummary(snapshot: AuditInputSnapshot): AuditSummary {
  const perf = snapshot.lighthouse.perf;
  const grade = perf >= 90 ? "A" : perf >= 80 ? "B" : perf >= 65 ? "C" : perf >= 50 ? "D" : "F";
  const baseScore = Math.round((perf + snapshot.lighthouse.a11y + snapshot.lighthouse.bp + snapshot.lighthouse.seo) / 4);
  const issues = [
    snapshot.lighthouse.lcpMs && snapshot.lighthouse.lcpMs > 2500
      ? {
          title: "Mobile LCP too slow",
          severity: snapshot.lighthouse.lcpMs > 4000 ? "critical" : "high",
          impact: `Mobile LCP is ${snapshot.lighthouse.lcpMs}ms; benchmark target is < 1800ms.`,
          fix: "Inline critical CSS, defer non-critical scripts, ship the hero image with fetchpriority=high and a mobile-optimized srcset.",
        }
      : null,
    (snapshot.extracted?.trialFormFieldCount ?? 0) > 5
      ? {
          title: "Trial booking form has too many fields",
          severity: "high",
          impact: `Form asks for ${snapshot.extracted?.trialFormFieldCount ?? 0} fields; >5 cuts mobile completion roughly in half.`,
          fix: "Drop to name + email + slot. Move the rest to a post-booking onboarding email.",
        }
      : null,
    snapshot.extracted?.hasOnlineBooking === false
      ? {
          title: "No online booking on the hero",
          severity: "critical",
          impact: "Visitors must phone or email to book, which kills mobile conversion.",
          fix: "Embed a 2-tap mobile booking flow such as Combat Calendar above the fold.",
        }
      : null,
    (snapshot.extracted?.trustSignalCount ?? 0) < 3
      ? {
          title: "Weak trust signals near the CTA",
          severity: "medium",
          impact: "Lineage, federation badges, and reviews live on the About page instead of beside the booking button.",
          fix: "Pull 2-3 trust signals into the hero or directly beside the booking action.",
        }
      : null,
    snapshot.lighthouse.seo < 90
      ? {
          title: "SEO basics missing",
          severity: "medium",
          impact: `Lighthouse SEO is ${snapshot.lighthouse.seo}. Likely missing JSON-LD, canonical tags, or meta descriptions.`,
          fix: "Add LocalBusiness + Service + FAQPage JSON-LD and complete the meta description block.",
        }
      : null,
  ].filter((entry): entry is Exclude<typeof entry, null> => Boolean(entry));

  const safeIssues = (issues.length > 0
    ? issues
    : [
        {
          title: "Audit baseline",
          severity: "low",
          impact: "Site cleared baseline checks but conversion-specific reviews are still recommended.",
          fix: "Run a UX session with 5 beginners and watch the trial booking flow.",
        },
      ]
  ).map((entry) => ({
    ...entry,
    severity: entry.severity as "low" | "medium" | "high" | "critical",
  }));

  const summary: AuditSummary = {
    scoreSummary: {
      perf: snapshot.lighthouse.perf,
      a11y: snapshot.lighthouse.a11y,
      bp: snapshot.lighthouse.bp,
      seo: snapshot.lighthouse.seo,
    },
    overallGrade: grade,
    top5Issues: safeIssues.slice(0, 5),
    nicheRecommendations: [
      `Surface trial action above the fold for the ${snapshot.niche ?? "academy"} audience.`,
      "Group schedule by experience level by default, not by time.",
      "Move trust signals (lineage, reviews) into the hero or beside the primary CTA.",
    ],
    estimatedRevampLift: {
      conversion: "+25% to +60% trial signups",
      performance: "Mobile LCP under 1.8s",
      a11y: "Lighthouse a11y ≥ 95",
    },
    dojoPulse: {
      score: Math.max(20, Math.min(100, baseScore - 10)),
      components: {
        performance: snapshot.lighthouse.perf,
        accessibility: snapshot.lighthouse.a11y,
        bestPractices: snapshot.lighthouse.bp,
        seo: snapshot.lighthouse.seo,
        trialFriction: snapshot.extracted?.trialFormFieldCount && snapshot.extracted.trialFormFieldCount > 5 ? 35 : 75,
        trustSignals: snapshot.extracted?.trustSignalCount && snapshot.extracted.trustSignalCount >= 3 ? 80 : 45,
      },
    },
    predictedRevenueLift: {
      low: "$1,200/mo",
      high: "$6,800/mo",
      confidence: 0.62,
    },
    similarProjectIds: [],
    mockupIdeas: ["hero with belt-progression timeline", "trust-signal rail beside booking CTA"],
  };

  return auditSummarySchema.parse(summary);
}
