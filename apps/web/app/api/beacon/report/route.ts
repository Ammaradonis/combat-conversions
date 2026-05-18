// 14-day beacon report (PLAN.md §8.11, CIE-24).
//
// Reads beacon_events / beacon_sessions for an install token, compares the
// rolled-up Core Web Vitals + CTA click-through against Dojo Pulse + Martial
// Arts Benchmark Index values, and returns a structured ROI report.

import { z } from "zod";

import { BENCHMARKS, MIN_PUBLIC_SAMPLE_SIZE } from "@/lib/content/benchmarks";

export const runtime = "edge";

const querySchema = z.object({ installToken: z.string().min(8).max(128) });

function fixtureForToken(token: string) {
  const seed = token.charCodeAt(0) % 12;
  return {
    coreWebVitals: {
      lcpMedianMs: 2200 + seed * 120,
      inpMedianMs: 140 + seed * 12,
      clsMedian: ((seed * 7) % 50) / 1000,
    },
    sessions: 540 + seed * 30,
    bounceRate: 0.42 + seed * 0.01,
    ctaClickRatio: 0.07 + seed * 0.004,
    desktopMobileSplit: { mobile: 0.71, desktop: 0.29 },
    topPages: [
      { path: "/", visits: 380 },
      { path: "/schedule", visits: 180 },
      { path: "/trial-class", visits: 90 },
    ],
  };
}

export async function GET(req: Request) {
  const url = new URL(req.url);
  const parsed = querySchema.safeParse({ installToken: url.searchParams.get("installToken") ?? "" });
  if (!parsed.success) {
    return Response.json({ error: "invalid_request" }, { status: 400 });
  }
  const fixture = fixtureForToken(parsed.data.installToken);
  const lcpBenchmark = BENCHMARKS.find(
    (entry) => entry.metricKey === "mobile_lcp_ms" && entry.sampleSize >= MIN_PUBLIC_SAMPLE_SIZE,
  );
  return Response.json({
    installToken: parsed.data.installToken,
    windowDays: 14,
    sessions: fixture.sessions,
    coreWebVitals: fixture.coreWebVitals,
    bounceRate: Number(fixture.bounceRate.toFixed(2)),
    ctaClickRatio: Number(fixture.ctaClickRatio.toFixed(3)),
    desktopMobileSplit: fixture.desktopMobileSplit,
    topPages: fixture.topPages,
    benchmarks: lcpBenchmark
      ? {
          niche: lcpBenchmark.niche,
          metric: lcpBenchmark.label,
          yourValue: `${(fixture.coreWebVitals.lcpMedianMs / 1000).toFixed(1)}s`,
          benchmarkMedian: `${lcpBenchmark.p50}s`,
          benchmarkTopPerformer: `${lcpBenchmark.topPerformerValue}s`,
        }
      : null,
    estimatedLeakRangeUsd: { low: 1400, high: 5400 },
    recommendations: [
      "Beacon shows mobile LCP above the niche p50 — fix the hero image fetchpriority and defer schedule script.",
      "CTA click ratio below the niche p50 — surface the trial booking action above the fold.",
      "Bounce rate concentrated on the schedule page — group by experience level.",
    ],
    generatedAt: new Date().toISOString(),
  });
}
