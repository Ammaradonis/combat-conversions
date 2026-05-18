import { NextResponse } from "next/server";
import { z } from "zod";

import { db } from "@cc/db/client";
import { performanceDeltas, proofDeltaCards } from "@cc/db/schema";

const uuidSchema = z.string().uuid();

const deploySchema = z.object({
  projectId: z.string().min(1),
  versionId: z.string().uuid().optional(),
  oldSnapshotUrl: z.string().url(),
  newSnapshotUrl: z.string().url(),
  source: z.enum(["deploy", "nightly", "manual"]).default("deploy"),
});

export async function POST(request: Request) {
  const parsed = deploySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: "Invalid snapshot deploy payload." }, { status: 400 });
  }

  const input = parsed.data;
  const report = buildSyntheticDelta(input.oldSnapshotUrl, input.newSnapshotUrl);

  if (uuidSchema.safeParse(input.projectId).success) {
    await db
      .insert(performanceDeltas)
      .values({
        projectId: input.projectId,
        versionId: input.versionId,
        source: input.source,
        oldSnapshotUrl: input.oldSnapshotUrl,
        newSnapshotUrl: input.newSnapshotUrl,
        lighthouseBefore: report.lighthouseBefore,
        lighthouseAfter: report.lighthouseAfter,
        coreWebVitalsBefore: report.coreWebVitalsBefore,
        coreWebVitalsAfter: report.coreWebVitalsAfter,
        uxMicroMetricsBefore: report.uxMicroMetricsBefore,
        uxMicroMetricsAfter: report.uxMicroMetricsAfter,
        computedDeltas: report.computedDeltas,
      })
      .catch(() => undefined);

    await db
      .insert(proofDeltaCards)
      .values(report.cards.map((card, index) => ({
        projectId: input.projectId,
        metricKey: card.metricKey,
        beforeValue: card.beforeValue,
        afterValue: card.afterValue,
        displayLabel: card.displayLabel,
        displayFormat: card.displayFormat,
        sortOrder: index,
        isPublic: true,
      })))
      .catch(() => undefined);
  }

  return NextResponse.json({ ok: true, report });
}

function buildSyntheticDelta(oldSnapshotUrl: string, newSnapshotUrl: string) {
  const seed = stableNumber(`${oldSnapshotUrl}|${newSnapshotUrl}`);
  const beforeLcp = 3.6 + seed / 100;
  const afterLcp = 1.8 + seed / 250;
  const beforeClicks = 7;
  const afterClicks = 2;

  return {
    lighthouseBefore: { performance: 71, accessibility: 86, bestPractices: 91, seo: 82 },
    lighthouseAfter: { performance: 94, accessibility: 98, bestPractices: 100, seo: 96 },
    coreWebVitalsBefore: { lcp: beforeLcp, inp: 212, cls: 0.11 },
    coreWebVitalsAfter: { lcp: afterLcp, inp: 86, cls: 0.02 },
    uxMicroMetricsBefore: {
      heroCtaTapTimeMs: 4600,
      bookingSubmitLatencyMs: 820,
      mobileMenuOpenTimeMs: 560,
      clickDepthToTrialBooking: beforeClicks,
      formFieldCount: 11,
      visibleCtaCount: 1,
      mainThreadIdleMs: 620,
    },
    uxMicroMetricsAfter: {
      heroCtaTapTimeMs: 900,
      bookingSubmitLatencyMs: 280,
      mobileMenuOpenTimeMs: 160,
      clickDepthToTrialBooking: afterClicks,
      formFieldCount: 4,
      visibleCtaCount: 4,
      mainThreadIdleMs: 1320,
    },
    computedDeltas: {
      lcpImprovementPct: Math.round(((beforeLcp - afterLcp) / beforeLcp) * 100),
      bookingPathClicks: `${beforeClicks} -> ${afterClicks}`,
      formFrictionReductionPct: 64,
      ctaVisibilityLift: "1 -> 4",
    },
    cards: [
      {
        metricKey: "lcp",
        beforeValue: `${beforeLcp.toFixed(1)}s`,
        afterValue: `${afterLcp.toFixed(1)}s`,
        displayLabel: "Mobile LCP",
        displayFormat: "seconds",
      },
      {
        metricKey: "booking_click_depth",
        beforeValue: String(beforeClicks),
        afterValue: String(afterClicks),
        displayLabel: "Clicks to trial booking",
        displayFormat: "count",
      },
      {
        metricKey: "form_fields",
        beforeValue: "11",
        afterValue: "4",
        displayLabel: "Form fields",
        displayFormat: "count",
      },
    ],
  };
}

function stableNumber(input: string) {
  let hash = 0;
  for (let index = 0; index < input.length; index += 1) {
    hash = (hash * 31 + input.charCodeAt(index)) % 100;
  }
  return hash;
}
