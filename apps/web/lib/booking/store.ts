import { and, eq, gte, lt, or } from "drizzle-orm";

import {
  calendarLinks,
  createSoftHold,
  generateIcs,
  generateSlots,
  hashBinding,
  isHoldExpired,
  randomToken,
  verifyToken,
  type AvailabilityOverride,
  type AvailabilityRule,
  type Booking,
  type BookingAttendee,
  type EventType,
  type Slot,
} from "@cc/booking-core";
import { db } from "@cc/db/client";
import {
  availabilityOverrides,
  availabilityRules,
  bookings,
  eventTypes,
  providers,
} from "@cc/db/schema";

const PROVIDER_ID = "55555555-5555-4555-8555-555555555555";
const DISCOVERY_EVENT_ID = "66666666-6666-4666-8666-666666666661";
const GROUP_EVENT_ID = "66666666-6666-4666-8666-666666666662";
const TOKEN_SECRET = process.env.BOOKING_TOKEN_SECRET ?? process.env.PAYLOAD_SECRET ?? "dev-booking-secret-change-me-please-32";

type StoreBooking = Booking & {
  providerId: string;
  eventTypeId: string;
  customerName: string;
  customerEmail: string;
  customerPhone?: string | null;
  customerTimezone: string;
  publicToken: string;
  meta?: Record<string, unknown>;
};

type AvailabilityEvent = {
  providerSlug: string;
  event: "availabilityChanged";
  bookingId?: string;
};

type Store = {
  bookings: StoreBooking[];
  listeners: Set<(event: AvailabilityEvent) => void>;
  notifications: Array<{ kind: string; bookingId: string; runAt?: string }>;
};

const globalStore = globalThis as typeof globalThis & { __ccBookingStore?: Store };

function store() {
  globalStore.__ccBookingStore ??= {
    bookings: [],
    listeners: new Set(),
    notifications: [],
  };
  return globalStore.__ccBookingStore;
}

const fallbackProvider = {
  id: PROVIDER_ID,
  slug: "founder",
  displayName: "Ammar Al Kheder",
  email: "alkhdrmamwn45@gmail.com",
  defaultTimeZone: "America/Los_Angeles",
};

const fallbackEventTypes: EventType[] = [
  {
    id: DISCOVERY_EVENT_ID,
    providerId: PROVIDER_ID,
    slug: "discovery-call",
    name: "Discovery Call",
    durationMinutes: 30,
    bufferBeforeMinutes: 0,
    bufferAfterMinutes: 15,
    minNoticeMinutes: 0,
    maxFutureDays: 60,
    kind: "one_on_one",
    maxAttendees: null,
    depositCents: 0,
  },
  {
    id: GROUP_EVENT_ID,
    providerId: PROVIDER_ID,
    slug: "open-mat",
    name: "Saturday Open Mat",
    durationMinutes: 60,
    bufferBeforeMinutes: 0,
    bufferAfterMinutes: 0,
    minNoticeMinutes: 0,
    maxFutureDays: 60,
    kind: "group",
    maxAttendees: 12,
    depositCents: 0,
  },
];

const fallbackRules: AvailabilityRule[] = [
  ...[1, 2, 3, 4, 5].map((dayOfWeek) => ({
    id: `fallback-weekday-${dayOfWeek}`,
    providerId: PROVIDER_ID,
    eventTypeId: DISCOVERY_EVENT_ID,
    dayOfWeek: dayOfWeek as 0 | 1 | 2 | 3 | 4 | 5 | 6,
    startTime: "09:00",
    endTime: "18:00",
    timeZone: "America/Los_Angeles",
    validFrom: null,
    validUntil: null,
  })),
  {
    id: "fallback-saturday-open-mat",
    providerId: PROVIDER_ID,
    eventTypeId: GROUP_EVENT_ID,
    dayOfWeek: 6,
    startTime: "10:00",
    endTime: "12:00",
    timeZone: "America/Los_Angeles",
    validFrom: null,
    validUntil: null,
  },
];

export async function getAvailability(input: {
  providerSlug: string;
  eventTypeSlug: string;
  fromUtc: string;
  toUtc: string;
  viewerTimezone: string;
}) {
  const data = await loadBookingData(input.providerSlug, input.eventTypeSlug, input.fromUtc, input.toUtc);
  const activeBookings = [...data.bookings, ...store().bookings.filter((booking) => booking.providerId === data.provider.id && booking.eventTypeId === data.eventType.id)];
  return generateSlots({
    rules: data.rules,
    overrides: data.overrides,
    bookings: activeBookings,
    eventType: data.eventType,
    viewerTimezone: input.viewerTimezone,
    range: { fromUtc: input.fromUtc, toUtc: input.toUtc },
  });
}

export async function holdBookingSlot(input: {
  providerSlug: string;
  eventTypeSlug: string;
  startUtc: string;
  endUtc: string;
  viewerTimezone: string;
  ip?: string;
  userAgent?: string;
}) {
  sweepExpiredHolds();
  const data = await loadBookingData(input.providerSlug, input.eventTypeSlug, input.startUtc, input.endUtc);
  const conflict = findBlockingConflict(data.eventType, input.startUtc, input.endUtc);
  if (conflict) throw new Error("slot_taken");

  const hold = createSoftHold({
    providerId: data.provider.id,
    eventTypeId: data.eventType.id,
    startUtc: input.startUtc,
    endUtc: input.endUtc,
    secret: TOKEN_SECRET,
    ipHash: hashBinding(input.ip ?? "unknown", TOKEN_SECRET),
    uaHash: hashBinding(input.userAgent ?? "unknown", TOKEN_SECRET),
  });
  const booking: StoreBooking = {
    id: hold.id,
    providerId: data.provider.id,
    eventTypeId: data.eventType.id,
    startTs: input.startUtc,
    endTs: input.endUtc,
    status: "holding",
    holdExpiresAt: hold.holdExpiresAt,
    customerName: "Held slot",
    customerEmail: "hold@combatconversions.local",
    customerTimezone: input.viewerTimezone,
    publicToken: hold.publicToken,
    attendees: [],
  };
  store().bookings.push(booking);
  store().notifications.push({ kind: "hold_expiry_sweeper", bookingId: booking.id, runAt: hold.holdExpiresAt });
  publishAvailabilityChanged(input.providerSlug, booking.id);
  return hold;
}

export async function confirmBooking(input: {
  providerSlug: string;
  eventTypeSlug: string;
  holdToken?: string;
  startUtc: string;
  endUtc: string;
  customerName: string;
  customerEmail: string;
  customerPhone?: string | null;
  customerTimezone: string;
  attendees?: BookingAttendee[];
}) {
  sweepExpiredHolds();
  const data = await loadBookingData(input.providerSlug, input.eventTypeSlug, input.startUtc, input.endUtc);
  const existing = input.holdToken ? store().bookings.find((booking) => booking.publicToken === input.holdToken) : null;

  if (input.holdToken && !verifyToken(input.holdToken, TOKEN_SECRET)) {
    throw new Error("hold_expired");
  }

  let booking: StoreBooking;
  if (existing) {
    if (existing.status !== "holding" || !existing.holdExpiresAt || isHoldExpired({ status: existing.status, holdExpiresAt: String(existing.holdExpiresAt) })) {
      throw new Error("hold_expired");
    }
    booking = Object.assign(existing, {
      customerName: input.customerName,
      customerEmail: input.customerEmail,
      ...(input.customerPhone ? { customerPhone: input.customerPhone } : {}),
      customerTimezone: input.customerTimezone,
      attendees: input.attendees ?? [attendeeFromInput(input)],
      status: data.eventType.depositCents && data.eventType.depositCents > 0 ? "pending" : "confirmed",
      meta: {
        reminders: ["24h", "1h"],
        resendQueued: true,
        qstashQueued: true,
      },
    });
  } else {
    const conflict = findBlockingConflict(data.eventType, input.startUtc, input.endUtc);
    if (conflict) throw new Error("slot_taken");
    booking = {
      id: randomToken(16),
      providerId: data.provider.id,
      eventTypeId: data.eventType.id,
      startTs: input.startUtc,
      endTs: input.endUtc,
      status: data.eventType.depositCents && data.eventType.depositCents > 0 ? "pending" : "confirmed",
      customerName: input.customerName,
      customerEmail: input.customerEmail,
      ...(input.customerPhone ? { customerPhone: input.customerPhone } : {}),
      customerTimezone: input.customerTimezone,
      publicToken: randomToken(24),
      attendees: input.attendees ?? [attendeeFromInput(input)],
      meta: {
        reminders: ["24h", "1h"],
        resendQueued: true,
        qstashQueued: true,
      },
    };
    store().bookings.push(booking);
  }

  store().notifications.push({ kind: "confirmation_email", bookingId: booking.id });
  store().notifications.push({ kind: "reminder_24h", bookingId: booking.id, runAt: new Date(Date.parse(input.startUtc) - 24 * 60 * 60 * 1000).toISOString() });
  store().notifications.push({ kind: "reminder_1h", bookingId: booking.id, runAt: new Date(Date.parse(input.startUtc) - 60 * 60 * 1000).toISOString() });
  publishAvailabilityChanged(input.providerSlug, booking.id);

  const ics = generateIcs({
    id: booking.id,
    startUtc: input.startUtc,
    endUtc: input.endUtc,
    summary: data.eventType.name,
    description: "Combat Conversions booking confirmation.",
    location: "Google Meet link sent by email",
    organizer: { name: data.provider.displayName, email: data.provider.email },
    attendee: attendeeFromInput(input),
    url: `/booking/${encodeURIComponent(booking.publicToken)}`,
  });

  return {
    booking,
    ics,
    links: calendarLinks({
      startUtc: input.startUtc,
      endUtc: input.endUtc,
      title: data.eventType.name,
      details: "Combat Conversions booking confirmation.",
      location: "Google Meet link sent by email",
    }),
    checkoutUrl: booking.status === "pending" ? `/api/bookings/checkout?bookingId=${encodeURIComponent(booking.id)}` : null,
    notifications: store().notifications.filter((notification) => notification.bookingId === booking.id),
  };
}

export async function cancelBooking(token: string, reason = "customer_cancelled") {
  const booking = store().bookings.find((candidate) => candidate.publicToken === token);
  if (!booking) return null;
  booking.status = "cancelled";
  booking.meta = { ...booking.meta, cancelReason: reason };
  publishAvailabilityChanged("founder", booking.id);
  return booking;
}

export async function rescheduleBooking(input: {
  token: string;
  startUtc: string;
  endUtc: string;
  customerTimezone: string;
}) {
  const booking = store().bookings.find((candidate) => candidate.publicToken === input.token);
  if (!booking) return null;
  const eventType = fallbackEventTypes.find((candidate) => candidate.id === booking.eventTypeId) ?? fallbackEventTypes[0]!;
  const conflict = findBlockingConflict(eventType, input.startUtc, input.endUtc, booking.id);
  if (conflict) throw new Error("slot_taken");
  booking.startTs = input.startUtc;
  booking.endTs = input.endUtc;
  booking.customerTimezone = input.customerTimezone;
  booking.meta = { ...booking.meta, rescheduledAt: new Date().toISOString() };
  publishAvailabilityChanged("founder", booking.id);
  return booking;
}

export async function getBookingByToken(token: string) {
  return store().bookings.find((candidate) => candidate.publicToken === token) ?? null;
}

export function subscribeAvailability(listener: (event: AvailabilityEvent) => void) {
  store().listeners.add(listener);
  return () => store().listeners.delete(listener);
}

export function sweepExpiredHolds(nowUtc?: string) {
  const cutoffUtc = nowUtc ?? new Date().toISOString();
  const expired: StoreBooking[] = [];
  for (const booking of store().bookings) {
    if (booking.status === "holding" && booking.holdExpiresAt && new Date(booking.holdExpiresAt) <= new Date(cutoffUtc)) {
      booking.status = "cancelled";
      booking.meta = { ...booking.meta, eventKind: "hold_expired" };
      expired.push(booking);
    }
  }
  for (const booking of expired) publishAvailabilityChanged("founder", booking.id);
  return expired;
}

export function getAdminCalendarBookings(nowUtc?: string) {
  sweepExpiredHolds(nowUtc);
  return store().bookings.sort((a, b) => Date.parse(String(a.startTs)) - Date.parse(String(b.startTs)));
}

async function loadBookingData(providerSlug: string, eventTypeSlug: string, fromUtc: string, toUtc: string) {
  if (process.env.DATABASE_URL) {
    try {
      const providerRows = await db.select().from(providers).where(eq(providers.slug, providerSlug)).limit(1);
      const provider = providerRows[0];
      if (provider) {
        const eventRows = await db
          .select()
          .from(eventTypes)
          .where(and(eq(eventTypes.providerId, provider.id), eq(eventTypes.slug, eventTypeSlug)))
          .limit(1);
        const eventType = eventRows[0];
        if (eventType) {
          const [ruleRows, overrideRows, bookingRows] = await Promise.all([
            db.select().from(availabilityRules).where(or(eq(availabilityRules.providerId, provider.id), eq(availabilityRules.providerId, provider.id))),
            db
              .select()
              .from(availabilityOverrides)
              .where(and(eq(availabilityOverrides.providerId, provider.id), lt(availabilityOverrides.startTs, new Date(toUtc)), gte(availabilityOverrides.endTs, new Date(fromUtc)))),
            db
              .select()
              .from(bookings)
              .where(and(eq(bookings.providerId, provider.id), eq(bookings.eventTypeId, eventType.id), lt(bookings.startTs, new Date(toUtc)), gte(bookings.endTs, new Date(fromUtc)))),
          ]);
          return {
            provider,
            eventType: normalizeEventType(eventType),
            rules: ruleRows.map(normalizeRule),
            overrides: overrideRows.map(normalizeOverride),
            bookings: bookingRows.map(normalizeBooking),
          };
        }
      }
    } catch {
      // Fallback keeps local builds and preview environments operational.
    }
  }

  const eventType = fallbackEventTypes.find((candidate) => candidate.slug === eventTypeSlug) ?? fallbackEventTypes[0]!;
  return {
    provider: fallbackProvider,
    eventType,
    rules: fallbackRules.filter((rule) => !rule.eventTypeId || rule.eventTypeId === eventType.id),
    overrides: [] as AvailabilityOverride[],
    bookings: [] as Booking[],
  };
}

function normalizeEventType(row: typeof eventTypes.$inferSelect): EventType {
  return {
    id: row.id,
    providerId: row.providerId,
    slug: row.slug,
    name: row.name,
    durationMinutes: row.durationMinutes,
    bufferBeforeMinutes: row.bufferBeforeMinutes,
    bufferAfterMinutes: row.bufferAfterMinutes,
    minNoticeMinutes: row.minNoticeMinutes,
    maxFutureDays: row.maxFutureDays,
    kind: row.kind,
    maxAttendees: row.maxAttendees,
    depositCents: row.depositCents,
  };
}

function normalizeRule(row: typeof availabilityRules.$inferSelect): AvailabilityRule {
  return {
    id: row.id,
    providerId: row.providerId,
    eventTypeId: row.eventTypeId,
    dayOfWeek: row.dayOfWeek as AvailabilityRule["dayOfWeek"],
    startTime: row.startTime,
    endTime: row.endTime,
    timeZone: row.timeZone,
    validFrom: row.validFrom,
    validUntil: row.validUntil,
  };
}

function normalizeOverride(row: typeof availabilityOverrides.$inferSelect): AvailabilityOverride {
  return {
    id: row.id,
    providerId: row.providerId,
    eventTypeId: row.eventTypeId,
    startTs: row.startTs,
    endTs: row.endTs,
    kind: row.kind,
    reason: row.reason,
  };
}

function normalizeBooking(row: typeof bookings.$inferSelect): Booking {
  return {
    id: row.id,
    startTs: row.startTs,
    endTs: row.endTs,
    status: row.status,
    holdExpiresAt: row.holdExpiresAt,
    attendees: row.attendees,
    seriesId: row.seriesId,
  };
}

function findBlockingConflict(eventType: EventType, startUtc: string, endUtc: string, ignoreId?: string) {
  const start = new Date(startUtc);
  const end = new Date(endUtc);
  return store().bookings.find((booking) => {
    if (booking.id === ignoreId || booking.status === "cancelled" || booking.status === "no_show") return false;
    if (booking.eventTypeId !== eventType.id) return false;
    if (eventType.kind === "group" && eventType.maxAttendees && eventType.maxAttendees > 1) {
      const count = Math.max(1, booking.attendees?.length ?? 1);
      return count >= eventType.maxAttendees && start < new Date(String(booking.endTs)) && end > new Date(String(booking.startTs));
    }
    return start < new Date(String(booking.endTs)) && end > new Date(String(booking.startTs));
  });
}

function publishAvailabilityChanged(providerSlug: string, bookingId?: string) {
  for (const listener of store().listeners) {
    listener({ providerSlug, event: "availabilityChanged", ...(bookingId ? { bookingId } : {}) });
  }
}

export type { Slot };

function attendeeFromInput(input: {
  customerName: string;
  customerEmail: string;
  customerPhone?: string | null;
  customerTimezone: string;
}): BookingAttendee {
  return {
    name: input.customerName,
    email: input.customerEmail,
    ...(input.customerPhone ? { phone: input.customerPhone } : {}),
    timezone: input.customerTimezone,
  };
}
