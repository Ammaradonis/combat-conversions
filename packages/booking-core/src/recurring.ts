import { RRule } from "rrule";

import { addMinutes, intersects, toDate } from "./time";

import type { Booking, EventType, RecurringOccurrence, WaitlistEntry } from "./types";

export function generateRecurringOccurrences(
  rrule: string,
  eventType: Pick<EventType, "durationMinutes">,
  range: { fromUtc: string; toUtc: string },
): RecurringOccurrence[] {
  const rule = RRule.fromString(rrule);
  return rule
    .between(new Date(range.fromUtc), new Date(range.toUtc), true)
    .map((start, index) => ({
      index,
      startUtc: start.toISOString(),
      endUtc: addMinutes(start, eventType.durationMinutes).toISOString(),
    }));
}

export function findRecurringConflict(occurrences: RecurringOccurrence[], existingBookings: Booking[]) {
  for (const occurrence of occurrences) {
    const start = new Date(occurrence.startUtc);
    const end = new Date(occurrence.endUtc);
    const conflict = existingBookings.find((booking) => {
      if (booking.status === "cancelled" || booking.status === "no_show") return false;
      return intersects(start, end, toDate(booking.startTs), toDate(booking.endTs));
    });
    if (conflict) return { occurrence, conflict };
  }
  return null;
}

export function splitGroupBooking(
  booking: Booking & { attendees: NonNullable<Booking["attendees"]> },
  attendeeEmail: string,
) {
  const remaining = booking.attendees.filter((attendee) => attendee.email !== attendeeEmail);
  const removed = booking.attendees.find((attendee) => attendee.email === attendeeEmail) ?? null;
  return { booking: { ...booking, attendees: remaining }, removed };
}

export function claimWaitlistEntry(
  token: string,
  entries: WaitlistEntry[],
  nowUtc = new Date().toISOString(),
) {
  const now = new Date(nowUtc);
  const entry = entries.find((candidate) => candidate.claimToken === token) ?? null;
  if (!entry || !entry.claimExpiresAt || new Date(entry.claimExpiresAt) <= now) {
    return { entry: null, nextEntries: entries, status: "expired" as const };
  }
  return {
    entry,
    nextEntries: entries.filter((candidate) => candidate.id !== entry.id),
    status: "claimed" as const,
  };
}
