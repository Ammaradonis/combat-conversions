export type LeadBelt = "white" | "blue" | "purple" | "brown" | "black";

export type ScoreRule = {
  event: string;
  points: number;
  max?: number;
  flag?: "hot" | "cold";
};

export type ActivityLike = {
  id?: string | number;
  type?: string;
  event?: string;
  data?: unknown;
  createdAt?: string | Date;
};

export type ScoreSignal = {
  event: string;
  points: number;
  count: number;
  capped: boolean;
  activityIds: string[];
};

export type ScoreResult = {
  score: number;
  isHot: boolean;
  belt: LeadBelt;
  signals: ScoreSignal[];
};

export const HOT_LEAD_THRESHOLD = 60;

export const SCORE_RULES: ScoreRule[] = [
  { event: "form_submit", points: 20 },
  { event: "audit_started", points: 25 },
  { event: "current_site_provided", points: 15 },
  { event: "niche_selected", points: 10 },
  { event: "case_study_view", points: 5, max: 30 },
  { event: "comparator_dragged", points: 5 },
  { event: "session_over_5min", points: 10 },
  { event: "call_booked", points: 50, flag: "hot" },
  { event: "in_socal", points: 15 },
  { event: "monthly_revenue_5k_plus", points: 10 },
];

const RULES_BY_EVENT = new Map(SCORE_RULES.map((rule) => [rule.event, rule]));

export function normalizeScoreEvent(activity: ActivityLike): string {
  const raw = activity.event ?? activity.type ?? "";
  if (raw === "comparator_drag") return "comparator_dragged";
  if (raw === "page_view" && isCaseStudyView(activity.data)) return "case_study_view";
  return raw;
}

export function scoreActivitySignals(activity: ActivityLike): string[] {
  const events = new Set<string>();
  const normalized = normalizeScoreEvent(activity);
  if (normalized) events.add(normalized);

  const data = asRecord(activity.data);
  if (!data) return [...events];

  if (hasNonEmptyString(data.currentSiteUrl) || hasNonEmptyString(data.current_site_url)) {
    events.add("current_site_provided");
  }

  if (hasNonEmptyString(data.niche)) {
    events.add("niche_selected");
  }

  if (isInSouthernCalifornia(data)) {
    events.add("in_socal");
  }

  if (isMonthlyRevenueAtLeastFiveK(data.monthlyRevenueRange ?? data.monthly_revenue_range)) {
    events.add("monthly_revenue_5k_plus");
  }

  if (Number(data.durationSeconds ?? data.sessionDurationSeconds ?? 0) >= 300) {
    events.add("session_over_5min");
  }

  return [...events];
}

export function recomputeScore(activities: ActivityLike[]): ScoreResult {
  const buckets = new Map<string, { count: number; activityIds: string[] }>();
  let forcedHot = false;

  for (const activity of activities) {
    for (const event of scoreActivitySignals(activity)) {
      const rule = RULES_BY_EVENT.get(event);
      if (!rule) continue;
      const bucket = buckets.get(event) ?? { count: 0, activityIds: [] };
      bucket.count += 1;
      if (activity.id !== undefined) bucket.activityIds.push(String(activity.id));
      buckets.set(event, bucket);
      if (rule.flag === "hot") forcedHot = true;
    }
  }

  const signals: ScoreSignal[] = [];
  let score = 0;

  for (const rule of SCORE_RULES) {
    const bucket = buckets.get(rule.event);
    if (!bucket) continue;
    const rawPoints = bucket.count * rule.points;
    const points = Math.min(rawPoints, rule.max ?? rawPoints);
    signals.push({
      event: rule.event,
      points,
      count: bucket.count,
      capped: points !== rawPoints,
      activityIds: bucket.activityIds,
    });
    score += points;
  }

  return {
    score,
    isHot: forcedHot || score >= HOT_LEAD_THRESHOLD,
    belt: leadBeltForScore(score),
    signals,
  };
}

export function leadBeltForScore(score: number): LeadBelt {
  if (score >= 80) return "black";
  if (score >= 60) return "brown";
  if (score >= 40) return "purple";
  if (score >= 20) return "blue";
  return "white";
}

export function leadBeltLabel(belt: LeadBelt): string {
  const labels: Record<LeadBelt, string> = {
    white: "White Belt",
    blue: "Blue Belt",
    purple: "Purple Belt",
    brown: "Brown Belt",
    black: "Black Belt",
  };
  return labels[belt];
}

export function beltPromotionForScoreChange(
  previousScore: number,
  nextScore: number,
): { fromBelt: LeadBelt; toBelt: LeadBelt; reason: string } | null {
  const fromBelt = leadBeltForScore(previousScore);
  const toBelt = leadBeltForScore(nextScore);
  if (fromBelt === toBelt) return null;
  return {
    fromBelt,
    toBelt,
    reason: `${leadBeltLabel(fromBelt)} to ${leadBeltLabel(toBelt)} after score moved from ${previousScore} to ${nextScore}.`,
  };
}

function isCaseStudyView(data: unknown): boolean {
  const record = asRecord(data);
  if (!record) return false;
  const path = String(record.path ?? record.url ?? "");
  return path.includes("/work") || record.kind === "case_study";
}

function asRecord(value: unknown): Record<string, unknown> | null {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

function hasNonEmptyString(value: unknown): boolean {
  return typeof value === "string" && value.trim().length > 0;
}

function isInSouthernCalifornia(data: Record<string, unknown>): boolean {
  const region = String(data.region ?? data.state ?? "").toLowerCase();
  const city = String(data.city ?? "").toLowerCase();
  const country = String(data.country ?? "").toLowerCase();
  const source = `${region} ${city} ${country}`;
  return (
    source.includes("california") ||
    source.includes("ca") ||
    source.includes("san diego") ||
    source.includes("los angeles") ||
    source.includes("orange county") ||
    source.includes("riverside")
  );
}

function isMonthlyRevenueAtLeastFiveK(value: unknown): boolean {
  if (typeof value === "number") return value >= 5000;
  if (typeof value !== "string") return false;
  const normalized = value.toLowerCase().replace(/[$,\s]/g, "");
  if (normalized.includes("5k") || normalized.includes("10k") || normalized.includes("20k")) {
    return true;
  }
  const numbers = normalized.match(/\d+/g)?.map(Number) ?? [];
  return numbers.some((number) => number >= 5000);
}
