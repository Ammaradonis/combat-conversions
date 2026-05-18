import { describe, expect, it } from "vitest";

import { calculateRevenueLeak } from "./revenue";

describe("calculateRevenueLeak", () => {
  it("returns a higher estimate when booking is missing", () => {
    const without = calculateRevenueLeak({
      averageStudentMonthlyValueUsd: 180,
      monthlyWebsiteVisits: 2000,
      monthlyLeads: 30,
      closeRate: 0.35,
      niche: "bjj",
      hasOnlineBooking: false,
    });
    const with_ = calculateRevenueLeak({
      averageStudentMonthlyValueUsd: 180,
      monthlyWebsiteVisits: 2000,
      monthlyLeads: 30,
      closeRate: 0.35,
      niche: "bjj",
      hasOnlineBooking: true,
    });
    expect(without.projectedMonthlyLiftHigh).toBeGreaterThan(with_.projectedMonthlyLiftHigh);
    expect(without.assumptions.bookingLiftMultiplier).toBeGreaterThan(1);
    expect(with_.assumptions.bookingLiftMultiplier).toBe(1);
  });

  it("returns zero leak when actual lead rate already beats benchmark", () => {
    const result = calculateRevenueLeak({
      averageStudentMonthlyValueUsd: 200,
      monthlyWebsiteVisits: 500,
      monthlyLeads: 60,
      closeRate: 0.5,
      niche: "karate",
      hasOnlineBooking: true,
    });
    expect(result.projectedMonthlyLiftLow).toBe(0);
    expect(result.confidenceScore).toBeGreaterThan(0);
  });

  it("includes assumptions and caveats on every output", () => {
    const result = calculateRevenueLeak({
      averageStudentMonthlyValueUsd: 150,
      monthlyWebsiteVisits: 800,
      monthlyLeads: 12,
      closeRate: 0.25,
      hasOnlineBooking: false,
    });
    expect(result.assumptions.benchmarkVisitorToLeadRate).toBeGreaterThan(0);
    expect(result.caveats.length).toBeGreaterThan(0);
  });
});
