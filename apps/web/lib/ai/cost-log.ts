// AI call cost logger (PLAN.md §8.6). Writes to `ai_call_log` in production
// for PostHog LLM Observability + the $25/day cap. In dev/CI without a DB
// the call is logged via the app logger only.

import { sql } from "drizzle-orm";

import { db } from "@cc/db/client";

import { logger } from "@/lib/logger";

export type LlmCostEntry = {
  feature: string;
  model: string;
  promptTokens?: number;
  completionTokens?: number;
  costCents?: number;
  latencyMs?: number;
  status?: "ok" | "error" | "blocked";
  conversationId?: string | null;
  auditRequestId?: string | null;
  metadata?: Record<string, unknown>;
};

// Approximate cost ceiling per day in cents (PLAN.md §8.6 — $25/day).
export const DAILY_AI_BUDGET_CENTS = 2500;

let dailyTotal = 0;
let dailyResetAt = startOfNextDay();

function startOfNextDay(): number {
  const next = new Date();
  next.setUTCHours(24, 0, 0, 0);
  return next.getTime();
}

export function getDailyTotalCents(): number {
  if (Date.now() >= dailyResetAt) {
    dailyTotal = 0;
    dailyResetAt = startOfNextDay();
  }
  return dailyTotal;
}

export function isBudgetExceeded(): boolean {
  return getDailyTotalCents() >= DAILY_AI_BUDGET_CENTS;
}

export async function recordAiCost(entry: LlmCostEntry): Promise<void> {
  const cost = entry.costCents ?? 0;
  dailyTotal = getDailyTotalCents() + cost;
  if (dailyTotal >= DAILY_AI_BUDGET_CENTS) {
    logger.error("[ai-cost] daily budget exceeded", {
      dailyTotal,
      ceiling: DAILY_AI_BUDGET_CENTS,
      feature: entry.feature,
    });
  }
  try {
    if (process.env.DATABASE_URL) {
      await db.execute(sql`
        INSERT INTO ai_call_log (
          feature, model, prompt_tokens, completion_tokens, cost_cents,
          latency_ms, status, conversation_id, audit_request_id, metadata
        ) VALUES (
          ${entry.feature},
          ${entry.model},
          ${entry.promptTokens ?? 0},
          ${entry.completionTokens ?? 0},
          ${entry.costCents ?? 0},
          ${entry.latencyMs ?? null},
          ${entry.status ?? "ok"},
          ${entry.conversationId ?? null},
          ${entry.auditRequestId ?? null},
          ${entry.metadata ? JSON.stringify(entry.metadata) : null}::jsonb
        )
      `);
    }
  } catch (error) {
    logger.warn("[ai-cost] insert failed (continuing)", {
      error: error instanceof Error ? error.message : String(error),
    });
  }
  logger.info("[ai-cost]", entry);
}
