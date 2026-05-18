import { db } from "@cc/db/client";
import { activities, sessionAnnotations } from "@cc/db/schema";

export type SessionEvent = {
  timestampMs: number;
  type: string;
  label?: string;
  data?: unknown;
};

type IntentMoment = {
  timestampMs: number;
  label: string;
  summary: string;
  buyingIntentScore: number;
};

export async function annotateSessionRecording(input: {
  recordingId: string;
  leadId?: string;
  projectId: string;
  events: SessionEvent[];
}) {
  const moments = extractBuyingIntentMoments(input.events).slice(0, 5);
  const inserted = [];
  for (const moment of moments) {
    const rows = await db
      .insert(sessionAnnotations)
      .values({
        recordingId: input.recordingId,
        ...(input.leadId ? { leadId: input.leadId } : {}),
        projectId: input.projectId,
        timestampMs: moment.timestampMs,
        label: moment.label,
        summary: moment.summary,
        buyingIntentScore: moment.buyingIntentScore,
        source: "ai",
      })
      .returning();
    if (rows[0]) inserted.push(rows[0]);
    if (input.leadId) {
      await db.insert(activities).values({
        leadId: input.leadId,
        type: "session_annotation_added",
        data: { recordingId: input.recordingId, ...moment },
      });
    }
  }
  return inserted;
}

export function extractBuyingIntentMoments(events: SessionEvent[]) {
  const ranked = events
    .filter((event) => /booking|pricing|audit|comparator|proof|case/i.test(`${event.type} ${event.label ?? ""} ${JSON.stringify(event.data ?? {})}`))
    .map((event) => ({
      timestampMs: event.timestampMs,
      label: event.label ?? event.type.replaceAll("_", " "),
      summary: summarizeEvent(event),
      buyingIntentScore: scoreEvent(event),
    }))
    .sort((a, b) => b.buyingIntentScore - a.buyingIntentScore);

  return ranked.length >= 3 ? ranked : padMoments(ranked, events);
}

function summarizeEvent(event: SessionEvent): string {
  if (/booking/i.test(event.type + event.label)) return "Opened or engaged with the booking path.";
  if (/pricing/i.test(event.type + event.label)) return "Reviewed pricing or offer framing.";
  if (/comparator/i.test(event.type + event.label)) return "Compared before/after proof for a meaningful moment.";
  return `Engaged with ${event.label ?? event.type}.`;
}

function scoreEvent(event: SessionEvent): number {
  const text = `${event.type} ${event.label ?? ""}`.toLowerCase();
  if (text.includes("booking")) return 90;
  if (text.includes("pricing")) return 82;
  if (text.includes("audit")) return 78;
  if (text.includes("comparator")) return 72;
  return 60;
}

function padMoments(current: IntentMoment[], events: SessionEvent[]) {
  const padded = [...current];
  for (const event of events) {
    if (padded.length >= 3) break;
    padded.push({
      timestampMs: event.timestampMs,
      label: event.label ?? event.type,
      summary: summarizeEvent(event),
      buyingIntentScore: scoreEvent(event),
    });
  }
  return padded;
}
