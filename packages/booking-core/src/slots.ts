import {
  addDaysToPlainDate,
  addMinutes,
  comparePlainDate,
  contains,
  formatLocalIso,
  getDayOfWeek,
  getLocalParts,
  intersects,
  localDateTimeToUtc,
  parseTime,
  toDate,
} from "./time";

import type { AvailabilityOverride, AvailabilityRule, Booking, GenerateSlotsInput, Slot } from "./types";

type Interval = { start: Date; end: Date; closed?: boolean };

const ACTIVE_BLOCKING_STATUSES = new Set<Booking["status"]>(["holding", "pending", "confirmed"]);

export function generateSlots(input: GenerateSlotsInput): Slot[] {
  const rangeStart = new Date(input.range.fromUtc);
  const rangeEnd = new Date(input.range.toUtc);
  const now = new Date(input.nowUtc ?? new Date().toISOString());
  const minNoticeAt = addMinutes(now, input.eventType.minNoticeMinutes);
  const maxFutureAt = addMinutes(now, input.eventType.maxFutureDays * 24 * 60);
  const providerTimeZone = input.rules[0]?.timeZone ?? input.viewerTimezone;
  const localStart = getLocalParts(addMinutes(rangeStart, -24 * 60), providerTimeZone);
  const localEnd = getLocalParts(addMinutes(rangeEnd, 24 * 60), providerTimeZone);
  const slots: Slot[] = [];

  for (
    let cursor = { year: localStart.year, month: localStart.month, day: localStart.day };
    comparePlainDate(cursor, localEnd) <= 0;
    cursor = addDaysToPlainDate(cursor, 1)
  ) {
    const dailyIntervals = getDailyOpenIntervals(cursor, input.rules, input.overrides, input.eventType.id);
    const closedIntervals = getDailyClosedIntervals(input.overrides, input.eventType.id);

    for (const interval of dailyIntervals) {
      for (
        let start = new Date(interval.start);
        addMinutes(start, input.eventType.durationMinutes) <= interval.end;
        start = addMinutes(start, input.eventType.durationMinutes)
      ) {
        const end = addMinutes(start, input.eventType.durationMinutes);
        if (!intersects(start, end, rangeStart, rangeEnd)) continue;

        const slot = classifySlot({
          start,
          end,
          rangeStart,
          rangeEnd,
          minNoticeAt,
          maxFutureAt,
          closedIntervals,
          bookings: input.bookings,
          durationMinutes: input.eventType.durationMinutes,
          bufferBeforeMinutes: input.eventType.bufferBeforeMinutes,
          bufferAfterMinutes: input.eventType.bufferAfterMinutes,
          maxAttendees: input.eventType.maxAttendees,
          kind: input.eventType.kind,
          viewerTimezone: input.viewerTimezone,
        });
        slots.push(slot);
      }
    }
  }

  return dedupeSlots(slots).sort((a, b) => Date.parse(a.startUtc) - Date.parse(b.startUtc));
}

function getDailyOpenIntervals(
  date: { year: number; month: number; day: number },
  rules: AvailabilityRule[],
  overrides: AvailabilityOverride[],
  eventTypeId: string,
): Interval[] {
  const dayOfWeek = getDayOfWeek(date);
  const intervals: Interval[] = [];

  for (const rule of rules) {
    if (rule.dayOfWeek !== dayOfWeek) continue;
    if (rule.eventTypeId && rule.eventTypeId !== eventTypeId) continue;
    if (!ruleAppliesOn(rule, date)) continue;
    const interval = localRuleToInterval(rule, date);
    if (interval) intervals.push(interval);
  }

  for (const override of overrides) {
    if (override.kind !== "open") continue;
    if (override.eventTypeId && override.eventTypeId !== eventTypeId) continue;
    intervals.push({ start: toDate(override.startTs), end: toDate(override.endTs) });
  }

  return intervals;
}

function getDailyClosedIntervals(overrides: AvailabilityOverride[], eventTypeId: string) {
  return overrides
    .filter((override) => override.kind === "closed" && (!override.eventTypeId || override.eventTypeId === eventTypeId))
    .map((override) => ({ start: toDate(override.startTs), end: toDate(override.endTs), closed: true }));
}

function ruleAppliesOn(rule: AvailabilityRule, date: { year: number; month: number; day: number }) {
  const localDayMs = Date.UTC(date.year, date.month - 1, date.day);
  if (rule.validFrom && localDayMs < plainDateMs(rule.validFrom)) return false;
  if (rule.validUntil && localDayMs > plainDateMs(rule.validUntil)) return false;
  return true;
}

function plainDateMs(value: string | Date) {
  const date = value instanceof Date ? value : new Date(value);
  return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
}

function localRuleToInterval(rule: AvailabilityRule, date: { year: number; month: number; day: number }) {
  const startTime = parseTime(rule.startTime);
  const endTime = parseTime(rule.endTime);
  const start = localDateTimeToUtc(rule.timeZone, { ...date, ...startTime });
  const end = localDateTimeToUtc(rule.timeZone, { ...date, ...endTime });
  if (!start || !end || end <= start) return null;
  return { start, end };
}

function classifySlot(input: {
  start: Date;
  end: Date;
  rangeStart: Date;
  rangeEnd: Date;
  minNoticeAt: Date;
  maxFutureAt: Date;
  closedIntervals: Interval[];
  bookings: Booking[];
  durationMinutes: number;
  bufferBeforeMinutes: number;
  bufferAfterMinutes: number;
  maxAttendees: number | null;
  kind: "one_on_one" | "group" | "recurring_series";
  viewerTimezone: string;
}): Slot {
  const base: Slot = {
    startUtc: input.start.toISOString(),
    endUtc: input.end.toISOString(),
    startLocal: formatLocalIso(input.start, input.viewerTimezone),
    endLocal: formatLocalIso(input.end, input.viewerTimezone),
    isAvailable: true,
  };

  if (!contains(input.rangeStart, input.rangeEnd, input.start, input.end)) {
    return { ...base, isAvailable: false, reason: "past" };
  }
  if (input.start < input.minNoticeAt) return { ...base, isAvailable: false, reason: "min_notice" };
  if (input.start > input.maxFutureAt) return { ...base, isAvailable: false, reason: "max_future" };
  if (input.closedIntervals.some((interval) => intersects(input.start, input.end, interval.start, interval.end))) {
    return { ...base, isAvailable: false, reason: "override_closed" };
  }

  const activeBookings = input.bookings.filter((booking) => ACTIVE_BLOCKING_STATUSES.has(booking.status));
  if (input.kind === "group" && input.maxAttendees && input.maxAttendees > 1) {
    const matching = activeBookings.filter((booking) =>
      intersects(input.start, input.end, toDate(booking.startTs), toDate(booking.endTs)),
    );
    const attendeeCount = matching.reduce((count, booking) => count + Math.max(1, booking.attendees?.length ?? 1), 0);
    const remaining = input.maxAttendees - attendeeCount;
    return {
      ...base,
      isAvailable: remaining > 0,
      ...(remaining > 0 ? {} : { reason: "capacity" as const }),
      capacityRemaining: Math.max(0, remaining),
      capacityTotal: input.maxAttendees,
    };
  }

  for (const booking of activeBookings) {
    const bookedStart = addMinutes(toDate(booking.startTs), -input.bufferBeforeMinutes);
    const bookedEnd = addMinutes(toDate(booking.endTs), input.bufferAfterMinutes);
    if (intersects(input.start, input.end, bookedStart, bookedEnd)) {
      const exact = intersects(input.start, input.end, toDate(booking.startTs), toDate(booking.endTs));
      return { ...base, isAvailable: false, reason: exact ? "booked" : "buffer" };
    }
  }

  return base;
}

function dedupeSlots(slots: Slot[]) {
  const byStart = new Map<string, Slot>();
  for (const slot of slots) {
    const existing = byStart.get(slot.startUtc);
    if (!existing || (!existing.isAvailable && slot.isAvailable)) {
      byStart.set(slot.startUtc, slot);
    }
  }
  return [...byStart.values()];
}
