import { describe, expect, it } from "vitest";

import { addEvent, emptyScore, tierFor, resetScore } from "./session-score";

describe("session score", () => {
  it("starts at silent", () => {
    expect(tierFor(emptyScore().total)).toBe("silent");
  });

  it("escalates across thresholds", () => {
    let score = emptyScore();
    for (let i = 0; i < 5; i += 1) score = addEvent(score, "case_study_view");
    score = addEvent(score, "audit_reopen");
    expect(tierFor(score.total)).toBe("hint");
    score = addEvent(score, "audit_submit");
    score = addEvent(score, "booking_view");
    expect(tierFor(score.total)).toBe("inline-audit");
    score = addEvent(score, "chat_book_intent");
    score = addEvent(score, "audit_submit");
    expect(tierFor(score.total)).toBeOneOf(["inline-audit", "exit-intent"]);
  });

  it("respects per-event caps", () => {
    let score = emptyScore();
    for (let i = 0; i < 20; i += 1) score = addEvent(score, "page_view");
    expect(score.byEvent.page_view).toBeLessThanOrEqual(8);
  });

  it("reset returns to empty", () => {
    const score = resetScore();
    expect(score.total).toBe(0);
  });
});

// extend expect with a tiny "oneOf" helper
declare module "vitest" {
  interface Assertion {
    toBeOneOf(values: unknown[]): void;
  }
}

import { expect as vitestExpect } from "vitest";
vitestExpect.extend({
  toBeOneOf(received: unknown, values: unknown[]) {
    const pass = values.includes(received);
    return {
      pass,
      message: () => `expected ${received} to be one of ${values.join(", ")}`,
    };
  },
});
