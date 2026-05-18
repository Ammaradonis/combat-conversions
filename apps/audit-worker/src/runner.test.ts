import { describe, expect, it, vi } from "vitest";

import { runAuditJob } from "./runner";

describe("runAuditJob", () => {
  it("runs the pipeline end-to-end and returns a structured summary", async () => {
    const persist = vi.fn().mockResolvedValue(undefined);
    const result = await runAuditJob(
      { auditRequestId: "audit-1", url: "https://test-academy.com", niche: "bjj" },
      {
        fetchPage: async () => ({
          html: "<html><form><input/><input/><input/><input/><input/><input/></form><span>IBJJF affiliated</span></html>",
          status: 200,
        }),
        runLighthouse: async () => ({ perf: 42, a11y: 70, bp: 75, seo: 60, lcpMs: 3800, inpMs: 400 }),
        persist,
      },
    );
    expect(result.summary.overallGrade).toBe("F");
    expect(result.lighthouse.perf).toBe(42);
    expect(persist).toHaveBeenCalledOnce();
    expect(persist.mock.calls[0]?.[0].auditRequestId).toBe("audit-1");
  });

  it("surfaces the lcp issue when mobile LCP is slow", async () => {
    const { summary } = await runAuditJob(
      { auditRequestId: "audit-2", url: "https://slow-academy.com" },
      {
        fetchPage: async () => ({ html: "<html></html>", status: 200 }),
        runLighthouse: async () => ({ perf: 35, a11y: 70, bp: 75, seo: 80, lcpMs: 5200 }),
      },
    );
    expect(summary.top5Issues.some((issue) => issue.title.toLowerCase().includes("lcp"))).toBe(true);
  });
});
