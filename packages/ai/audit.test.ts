import { describe, expect, it } from "vitest";

import { buildAuditPrompt, offlineAuditSummary, auditSummarySchema } from "./audit";

describe("audit", () => {
  const snapshot = {
    url: "https://example-academy.com",
    niche: "bjj",
    lighthouse: { perf: 41, a11y: 72, bp: 75, seo: 64, lcpMs: 3800, inpMs: 412 },
    extracted: {
      hasOnlineBooking: false,
      trialFormFieldCount: 11,
      ctaContrast: 3.2,
      trustSignalCount: 1,
      hasLineageBadge: false,
    },
  } as const;

  it("buildAuditPrompt includes URL + niche + lighthouse", () => {
    const prompt = buildAuditPrompt(snapshot);
    expect(prompt).toContain("https://example-academy.com");
    expect(prompt).toContain("Niche: bjj");
    expect(prompt).toContain("perf=41");
    expect(prompt).toContain("Mobile LCP: 3800ms");
  });

  it("offlineAuditSummary matches schema and ranks the obvious issues", () => {
    const summary = offlineAuditSummary(snapshot);
    auditSummarySchema.parse(summary);
    expect(summary.overallGrade).toBe("F");
    expect(summary.top5Issues.some((issue) => issue.title.toLowerCase().includes("lcp"))).toBe(true);
    expect(summary.top5Issues.some((issue) => issue.title.toLowerCase().includes("booking"))).toBe(true);
    expect(summary.predictedRevenueLift.confidence).toBeGreaterThan(0);
  });

  it("downgrades to a clean grade when scores are high", () => {
    const happy = offlineAuditSummary({
      ...snapshot,
      lighthouse: { perf: 95, a11y: 98, bp: 99, seo: 95 },
      extracted: {
        hasOnlineBooking: true,
        trialFormFieldCount: 3,
        trustSignalCount: 4,
        ctaContrast: 6,
        hasLineageBadge: true,
      },
    });
    expect(happy.overallGrade).toBe("A");
    expect(happy.top5Issues.length).toBeGreaterThan(0);
  });
});
