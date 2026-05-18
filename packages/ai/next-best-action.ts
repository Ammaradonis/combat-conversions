import { z } from "zod";

export const suggestionSchema = z.object({
  action: z.enum([
    "send_email",
    "send_sms",
    "enroll_in_sequence",
    "book_call",
    "send_audit_link",
    "wait",
    "mark_lost",
  ]),
  reason: z.string().min(1),
  confidence: z.number().min(0).max(1),
  payload: z.record(z.unknown()),
  citations: z.array(z.object({ activityId: z.string(), quote: z.string() })),
});

export type Suggestion = z.infer<typeof suggestionSchema>;

export type LeadSnapshot = {
  lead: {
    id: string;
    email: string;
    name?: string | null;
    score: number;
    status: string;
    currentSiteUrl?: string | null;
    niche?: string | null;
  };
  activities: ActivityLike[];
  emails?: Array<{ direction: string; subject?: string | null; body: string; createdAt?: Date | string }>;
  sms?: Array<{ direction: string; body: string; createdAt?: Date | string }>;
};

export async function suggestNextAction(snapshot: LeadSnapshot): Promise<Suggestion> {
  return suggestNextActionFromSnapshot(snapshot);
}

export function suggestNextActionFromSnapshot(snapshot: LeadSnapshot): Suggestion {
  const score = snapshot.lead.score;
  const latestActivity = snapshot.activities.at(0);
  const citations = buildCitations(snapshot.activities);

  if (snapshot.lead.status === "lost") {
    return suggestionSchema.parse({
      action: "wait",
      reason: "This lead is already marked lost; avoid restarting outreach without a new inbound signal.",
      confidence: 0.78,
      payload: {},
      citations,
    });
  }

  if (!snapshot.lead.currentSiteUrl) {
    return suggestionSchema.parse({
      action: "send_audit_link",
      reason: "The lead has not provided a current website yet, so the next useful step is to request the URL and frame it as a quick audit.",
      confidence: 0.82,
      payload: {
        templateSlug: "lead-autoresponder",
        subject: "Want me to audit the academy site?",
      },
      citations,
    });
  }

  if (score >= 60 || snapshot.activities.some((activity) => (activity.type ?? activity.event) === "call_booked")) {
    const reason = strongestReason(snapshot.activities);
    return suggestionSchema.parse({
      action: "send_email",
      reason: `This lead is hot at ${score} points. Send a personal reply that references ${reason}.`,
      confidence: 0.9,
      payload: {
        templateSlug: "hot-lead-personal-reachout",
        draft: buildHotLeadDraft(snapshot, reason),
      },
      citations,
    });
  }

  if (snapshot.activities.some((activity) => (activity.type ?? activity.event) === "audit_completed")) {
    return suggestionSchema.parse({
      action: "book_call",
      reason: "The audit is complete but the lead has not crossed the hot threshold; invite them to review the top finding live.",
      confidence: 0.76,
      payload: { bookingPath: "/book/founder/discovery-call" },
      citations,
    });
  }

  if (latestActivity) {
    return suggestionSchema.parse({
      action: "enroll_in_sequence",
      reason: "The lead has started engaging but needs more proof before a personal reach-out.",
      confidence: 0.72,
      payload: { sequenceName: "BJJ academy 14-day trial nurture" },
      citations,
    });
  }

  return suggestionSchema.parse({
    action: "wait",
    reason: "There is not enough CRM activity yet to justify outreach beyond the autoresponder.",
    confidence: 0.61,
    payload: {},
    citations,
  });
}

function buildCitations(activitiesInput: ActivityLike[]): Suggestion["citations"] {
  return activitiesInput.slice(0, 3).map((activity, index) => ({
    activityId: String(activity.id ?? index),
    quote: `${activity.type ?? activity.event ?? "activity"} ${JSON.stringify(activity.data ?? {}).slice(0, 120)}`,
  }));
}

function buildHotLeadDraft(snapshot: LeadSnapshot, reason?: string): string {
  const name = snapshot.lead.name?.split(" ")[0] ?? "there";
  const detail = reason ?? "your recent activity around the audit";
  return `Hi ${name}, I noticed ${detail}. The fastest next step is a short audit review so I can show where the academy site is leaking trial-class interest.`;
}

function strongestReason(activities: ActivityLike[]): string {
  const activity = activities.find((item) => (item.type ?? item.event) === "call_booked")
    ?? activities.find((item) => (item.type ?? item.event) === "email_clicked")
    ?? activities.find((item) => String(item.type ?? item.event).includes("audit"))
    ?? activities[0];
  return String(activity?.type ?? activity?.event ?? "recent engagement").replaceAll("_", " ");
}

type ActivityLike = {
  id?: string | number;
  type?: string;
  event?: string;
  data?: unknown;
  createdAt?: string | Date;
};
