import { describe, expect, it } from "vitest";

import { explainIntentTimeline } from "./intent";
import { leadBeltForScore, recomputeScore } from "./scoring";
import { previewSequenceGraph, validateSequenceGraph } from "./sequences";

describe("Combat CRM scoring", () => {
  it("recomputes scores with derived signals and capped repeated events", () => {
    const result = recomputeScore([
      {
        id: "form",
        type: "form_submit",
        data: {
          currentSiteUrl: "https://academy.example",
          niche: "bjj",
          city: "San Diego",
          monthlyRevenueRange: "$5k-$10k",
        },
      },
      ...Array.from({ length: 9 }, (_, index) => ({
        id: `case-${index}`,
        type: "page_view",
        data: { path: `/work/case-${index}` },
      })),
    ]);

    expect(result.score).toBe(100);
    expect(result.isHot).toBe(true);
    expect(result.belt).toBe("black");
    expect(result.signals.find((signal) => signal.event === "case_study_view")?.points).toBe(30);
  });

  it("maps numeric scores to belt stages", () => {
    expect(leadBeltForScore(0)).toBe("white");
    expect(leadBeltForScore(20)).toBe("blue");
    expect(leadBeltForScore(40)).toBe("purple");
    expect(leadBeltForScore(60)).toBe("brown");
    expect(leadBeltForScore(80)).toBe("black");
  });
});

describe("Combat CRM intent explanations", () => {
  it("creates deterministic top reasons for hot lead timelines", () => {
    const explanation = explainIntentTimeline([
      { id: "1", type: "page_view", data: { path: "/" }, createdAt: "2026-05-01T10:00:00Z" },
      {
        id: "2",
        type: "comparator_drag",
        data: { section: "booking" },
        createdAt: "2026-05-01T10:02:00Z",
      },
      {
        id: "3",
        type: "email_clicked",
        data: { href: "/pricing" },
        createdAt: "2026-05-02T10:00:00Z",
      },
      { id: "4", type: "page_view", data: { path: "/pricing" }, createdAt: "2026-05-02T10:02:00Z" },
    ]);

    expect(explanation.topSignals.map((signal) => signal.key)).toContain("comparator_booking_drag");
    expect(explanation.topSignals.map((signal) => signal.key)).toContain("return_visit_72h");
    expect(explanation.summary).toContain("lead at");
  });
});

describe("Combat CRM sequence graphs", () => {
  const graph = {
    nodes: [
      { id: "trigger", kind: "trigger" as const, config: { trigger: "lead.created" }, position: { x: 0, y: 0 } },
      { id: "wait", kind: "wait" as const, config: { delay: "2h" }, position: { x: 200, y: 0 } },
      { id: "email", kind: "action" as const, config: { action: "send_email" }, position: { x: 400, y: 0 } },
    ],
    edges: [
      { fromNodeId: "trigger", toNodeId: "wait" },
      { fromNodeId: "wait", toNodeId: "email" },
    ],
  };

  it("validates and previews an acyclic sequence", () => {
    expect(validateSequenceGraph(graph)).toEqual({ ok: true, entryNodeId: "trigger" });
    expect(previewSequenceGraph(graph).map((step) => step.nodeId)).toEqual(["trigger", "wait", "email"]);
  });

  it("rejects cycles at save time", () => {
    const result = validateSequenceGraph({
      ...graph,
      edges: [...graph.edges, { fromNodeId: "email", toNodeId: "wait" }],
    });
    expect(result.ok).toBe(false);
    expect(result.ok ? [] : result.errors.join(" ")).toContain("cycle");
  });
});
