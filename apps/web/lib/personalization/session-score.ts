// PLAN.md §9.16 — Sensei's Shadow + Intent-score progressive disclosure
// (CIE-16 + CIE-23). Anonymous, session-scoped, no PII, no cross-site graph.

export type SessionScore = {
  total: number;
  byEvent: Record<string, number>;
  lastEventAt: number;
};

export type ScoreEvent =
  | "page_view"
  | "case_study_view"
  | "case_study_dwell"
  | "comparator_drag"
  | "pricing_linger"
  | "audit_reopen"
  | "audit_submit"
  | "chat_open"
  | "chat_book_intent"
  | "service_niche_view"
  | "booking_view";

const SCORE_TABLE: Record<ScoreEvent, number> = {
  page_view: 1,
  case_study_view: 3,
  case_study_dwell: 5,
  comparator_drag: 6,
  pricing_linger: 8,
  audit_reopen: 12,
  audit_submit: 15,
  chat_open: 4,
  chat_book_intent: 18,
  service_niche_view: 4,
  booking_view: 10,
};

// Per-event soft caps so a single noisy event can't push the score across
// thresholds (PLAN.md: "Score increments are deterministic and capped").
const EVENT_CAPS: Partial<Record<ScoreEvent, number>> = {
  page_view: 8,
  case_study_view: 18,
  case_study_dwell: 25,
  comparator_drag: 24,
  service_niche_view: 16,
};

export type IntentTier = "silent" | "hint" | "inline-audit" | "exit-intent";

export function tierFor(score: number): IntentTier {
  if (score >= 70) return "exit-intent";
  if (score >= 41) return "inline-audit";
  if (score >= 21) return "hint";
  return "silent";
}

export function emptyScore(): SessionScore {
  return { total: 0, byEvent: {}, lastEventAt: 0 };
}

export function addEvent(score: SessionScore, event: ScoreEvent): SessionScore {
  const delta = SCORE_TABLE[event] ?? 0;
  const currentForEvent = (score.byEvent[event] ?? 0) + delta;
  const cap = EVENT_CAPS[event] ?? Number.POSITIVE_INFINITY;
  const cappedForEvent = Math.min(currentForEvent, cap);
  const appliedDelta = cappedForEvent - (score.byEvent[event] ?? 0);
  return {
    total: Math.min(100, score.total + appliedDelta),
    byEvent: { ...score.byEvent, [event]: cappedForEvent },
    lastEventAt: Date.now(),
  };
}

export function resetScore(): SessionScore {
  return emptyScore();
}
