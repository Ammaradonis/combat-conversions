// Admin-only AI cost rollup (PLAN.md §8.6). Used by /admin/ai/eval to power
// the cost-per-feature dashboard. Phase 8 swaps the body for an SQL aggregate
// on ai_call_log.

import { getDailyTotalCents, DAILY_AI_BUDGET_CENTS } from "@/lib/ai/cost-log";

export const runtime = "edge";

export async function GET() {
  const dailyTotalCents = getDailyTotalCents();
  return Response.json({
    dailyTotalCents,
    dailyBudgetCents: DAILY_AI_BUDGET_CENTS,
    remainingCents: Math.max(0, DAILY_AI_BUDGET_CENTS - dailyTotalCents),
    exceeded: dailyTotalCents >= DAILY_AI_BUDGET_CENTS,
  });
}
