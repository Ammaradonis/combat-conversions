import {
  leadBeltLabel,
  recomputeScore,
  type ActivityLike,
  type LeadBelt,
} from "./scoring";

export type IntentReason = {
  key: string;
  label: string;
  detail: string;
  weight: number;
  activityIds: string[];
};

export type IntentTimelineItem = {
  activityId: string;
  event: string;
  label: string;
  createdAt?: string;
};

export type IntentExplanation = {
  score: number;
  belt: LeadBelt;
  summary: string;
  reasons: IntentReason[];
  topSignals: IntentReason[];
  timeline: IntentTimelineItem[];
  generatedAt: string;
};

const REASON_DEFINITIONS: Array<{
  key: string;
  label: string;
  weight: number;
  matches: (activity: ActivityLike) => boolean;
  detail: (count: number) => string;
}> = [
  {
    key: "audit_reopened",
    label: "Audit reopened",
    weight: 16,
    matches: (activity) =>
      (activity.type ?? activity.event) === "audit_completed" &&
      stringIncludes(activity.data, "reopened"),
    detail: (count) => `Audit evidence was revisited ${count} time${count === 1 ? "" : "s"}.`,
  },
  {
    key: "comparator_booking_drag",
    label: "Dragged comparator near booking",
    weight: 14,
    matches: (activity) =>
      ["comparator_drag", "comparator_dragged"].includes(String(activity.type ?? activity.event)) &&
      stringIncludes(activity.data, "booking"),
    detail: (count) => `Comparator was dragged across booking-related content ${count} time${count === 1 ? "" : "s"}.`,
  },
  {
    key: "pricing_viewed",
    label: "Pricing viewed",
    weight: 12,
    matches: (activity) =>
      (activity.type ?? activity.event) === "page_view" && stringIncludes(activity.data, "pricing"),
    detail: (count) => `Pricing or offer pages were viewed ${count} time${count === 1 ? "" : "s"}.`,
  },
  {
    key: "booking_abandoned",
    label: "Booking abandoned",
    weight: 11,
    matches: (activity) =>
      (activity.type ?? activity.event) === "booking_abandoned" ||
      stringIncludes(activity.data, "time_selection"),
    detail: () => "Booking flow reached time selection but did not confirm.",
  },
  {
    key: "email_clicked",
    label: "Email clicked",
    weight: 10,
    matches: (activity) => (activity.type ?? activity.event) === "email_clicked",
    detail: (count) => `Lead clicked ${count} tracked email link${count === 1 ? "" : "s"}.`,
  },
  {
    key: "return_visit_72h",
    label: "Returned within 72 hours",
    weight: 9,
    matches: () => false,
    detail: () => "Lead returned within 72 hours of first touch.",
  },
  {
    key: "call_booked",
    label: "Call booked",
    weight: 20,
    matches: (activity) => (activity.type ?? activity.event) === "call_booked",
    detail: () => "Lead booked a call, which forces hot-lead handling.",
  },
];

export function explainIntentTimeline(activities: ActivityLike[], now = new Date()): IntentExplanation {
  const ordered = [...activities].sort((a, b) => timestamp(a) - timestamp(b));
  const score = recomputeScore(ordered);
  const reasons = collectReasons(ordered);
  const topSignals = [...reasons].sort((a, b) => b.weight - a.weight).slice(0, 5);
  const strongest = topSignals[0]?.label.toLowerCase() ?? "recent activity";

  return {
    score: score.score,
    belt: score.belt,
    summary: `${leadBeltLabel(score.belt)} lead at ${score.score} points because of ${strongest}.`,
    reasons,
    topSignals,
    timeline: ordered.map((activity, index) => ({
      activityId: String(activity.id ?? index),
      event: String(activity.type ?? activity.event ?? "activity"),
      label: labelForActivity(activity),
      ...(activity.createdAt ? { createdAt: new Date(activity.createdAt).toISOString() } : {}),
    })),
    generatedAt: now.toISOString(),
  };
}

function collectReasons(activities: ActivityLike[]): IntentReason[] {
  const buckets = new Map<string, IntentReason>();

  for (const activity of activities) {
    for (const definition of REASON_DEFINITIONS) {
      if (!definition.matches(activity)) continue;
      const existing = buckets.get(definition.key);
      const activityId = String(activity.id ?? `${definition.key}-${existing?.activityIds.length ?? 0}`);
      if (existing) {
        existing.activityIds.push(activityId);
        existing.detail = definition.detail(existing.activityIds.length);
      } else {
        buckets.set(definition.key, {
          key: definition.key,
          label: definition.label,
          detail: definition.detail(1),
          weight: definition.weight,
          activityIds: [activityId],
        });
      }
    }
  }

  const returnVisit = detectReturnVisitWithin72Hours(activities);
  if (returnVisit) buckets.set(returnVisit.key, returnVisit);

  return [...buckets.values()].sort((a, b) => b.weight - a.weight);
}

function detectReturnVisitWithin72Hours(activities: ActivityLike[]): IntentReason | null {
  const pageViews = activities
    .filter((activity) => (activity.type ?? activity.event) === "page_view" && activity.createdAt)
    .sort((a, b) => timestamp(a) - timestamp(b));
  if (pageViews.length < 2) return null;
  const first = pageViews[0];
  if (!first) return null;
  for (const later of pageViews.slice(1)) {
    const hours = (timestamp(later) - timestamp(first)) / (1000 * 60 * 60);
    if (hours > 0 && hours <= 72) {
      return {
        key: "return_visit_72h",
        label: "Returned within 72 hours",
        detail: "Lead returned within 72 hours of first touch.",
        weight: 9,
        activityIds: [String(first.id ?? "first"), String(later.id ?? "return")],
      };
    }
  }
  return null;
}

function timestamp(activity: ActivityLike): number {
  if (!activity.createdAt) return 0;
  return new Date(activity.createdAt).getTime();
}

function labelForActivity(activity: ActivityLike): string {
  const event = String(activity.type ?? activity.event ?? "activity");
  if (event === "page_view") return `Viewed ${stringValue(activity.data, "path") ?? "a page"}`;
  if (event === "email_clicked") return "Clicked a tracked email link";
  if (event === "call_booked") return "Booked a discovery call";
  if (event === "comparator_drag" || event === "comparator_dragged") return "Dragged the before/after comparator";
  return event.replaceAll("_", " ");
}

function stringIncludes(data: unknown, needle: string): boolean {
  return JSON.stringify(data ?? {}).toLowerCase().includes(needle.toLowerCase());
}

function stringValue(data: unknown, key: string): string | null {
  if (!data || typeof data !== "object" || Array.isArray(data)) return null;
  const value = (data as Record<string, unknown>)[key];
  return typeof value === "string" ? value : null;
}
