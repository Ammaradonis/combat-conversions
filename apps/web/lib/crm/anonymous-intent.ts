import { createActivityAndRecomputeScore } from "@/lib/crm/leads";

export type AnonymousIntentEvent = {
  type: string;
  data?: unknown;
  scoreDelta?: number;
};

export function disclosureLevelForIntentScore(score: number) {
  if (score >= 70) return "same_week_call_cta";
  if (score >= 41) return "inline_audit_banner";
  if (score >= 21) return "soft_command_palette_hint";
  return "silent";
}

export async function mergeAnonymousIntentIntoLead(leadId: string, events: AnonymousIntentEvent[]) {
  for (const event of events) {
    await createActivityAndRecomputeScore({
      leadId,
      type: event.type,
      data: { anonymousIntent: true, ...asRecord(event.data), scoreDelta: event.scoreDelta },
    });
  }
}

function asRecord(value: unknown): Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}
