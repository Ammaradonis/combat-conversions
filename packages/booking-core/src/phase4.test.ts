import { describe, expect, test } from "vitest";

import {
  calendarLinks,
  claimWaitlistEntry,
  createSoftHold,
  findRecurringConflict,
  generateIcs,
  generateRecurringOccurrences,
  generateSlots,
  hashBinding,
  isHoldExpired,
  localDateTimeToUtc,
  splitGroupBooking,
  transitionHold,
  verifyToken,
  type AvailabilityRule,
  type Booking,
  type EventType,
} from "./index";

const eventType: EventType = {
  id: "event-discovery",
  providerId: "provider-founder",
  slug: "discovery-call",
  name: "Discovery Call",
  durationMinutes: 30,
  bufferBeforeMinutes: 0,
  bufferAfterMinutes: 15,
  minNoticeMinutes: 0,
  maxFutureDays: 90,
  kind: "one_on_one",
  maxAttendees: null,
};

function weekdayRule(timeZone: string): AvailabilityRule {
  return {
    id: `rule-${timeZone}`,
    providerId: "provider-founder",
    eventTypeId: null,
    dayOfWeek: 1,
    startTime: "09:00",
    endTime: "11:00",
    timeZone,
    validFrom: null,
    validUntil: null,
  };
}

describe("generateSlots", () => {
  test("projects provider slots into the viewer timezone", () => {
    const slots = generateSlots({
      rules: [weekdayRule("America/Los_Angeles")],
      overrides: [],
      bookings: [],
      eventType,
      viewerTimezone: "Europe/Berlin",
      range: { fromUtc: "2026-03-23T00:00:00.000Z", toUtc: "2026-03-24T00:00:00.000Z" },
      nowUtc: "2026-03-01T00:00:00.000Z",
    });

    expect(slots).toHaveLength(4);
    expect(slots[0]?.startUtc).toBe("2026-03-23T16:00:00.000Z");
    expect(slots[0]?.startLocal).toContain("2026-03-23T17:00:00+01:00");
  });

  test("marks booked and buffer intervals unavailable", () => {
    const slots = generateSlots({
      rules: [weekdayRule("America/Los_Angeles")],
      overrides: [],
      bookings: [
        {
          id: "booking-1",
          startTs: "2026-03-23T16:30:00.000Z",
          endTs: "2026-03-23T17:00:00.000Z",
          status: "confirmed",
        },
      ],
      eventType,
      viewerTimezone: "America/Los_Angeles",
      range: { fromUtc: "2026-03-23T00:00:00.000Z", toUtc: "2026-03-24T00:00:00.000Z" },
      nowUtc: "2026-03-01T00:00:00.000Z",
    });

    expect(slots.map((slot) => slot.reason)).toEqual([undefined, "booked", "buffer", undefined]);
  });

  test("subtracts closed overrides and adds open overrides", () => {
    const slots = generateSlots({
      rules: [weekdayRule("America/Los_Angeles")],
      overrides: [
        {
          id: "closed",
          providerId: "provider-founder",
          eventTypeId: null,
          startTs: "2026-03-23T16:00:00.000Z",
          endTs: "2026-03-23T16:30:00.000Z",
          kind: "closed",
          reason: "blackout",
        },
        {
          id: "open",
          providerId: "provider-founder",
          eventTypeId: null,
          startTs: "2026-03-23T19:00:00.000Z",
          endTs: "2026-03-23T19:30:00.000Z",
          kind: "open",
          reason: "extra",
        },
      ],
      bookings: [],
      eventType,
      viewerTimezone: "America/Los_Angeles",
      range: { fromUtc: "2026-03-23T00:00:00.000Z", toUtc: "2026-03-24T00:00:00.000Z" },
      nowUtc: "2026-03-01T00:00:00.000Z",
    });

    expect(slots.some((slot) => slot.reason === "override_closed")).toBe(true);
    expect(slots.some((slot) => slot.startUtc === "2026-03-23T19:00:00.000Z" && slot.isAvailable)).toBe(true);
  });

  test("enforces min notice and max future windows", () => {
    const constrained: EventType = { ...eventType, minNoticeMinutes: 90, maxFutureDays: 1 };
    const slots = generateSlots({
      rules: [weekdayRule("America/Los_Angeles")],
      overrides: [],
      bookings: [],
      eventType: constrained,
      viewerTimezone: "America/Los_Angeles",
      range: { fromUtc: "2026-03-23T00:00:00.000Z", toUtc: "2026-03-24T00:00:00.000Z" },
      nowUtc: "2026-03-23T15:45:00.000Z",
    });

    expect(slots[0]?.reason).toBe("min_notice");
  });

  test("tracks group capacity instead of hard-disabling the first attendee", () => {
    const groupEvent: EventType = { ...eventType, kind: "group", maxAttendees: 12 };
    const bookings: Booking[] = [
      {
        id: "group-1",
        startTs: "2026-03-23T16:00:00.000Z",
        endTs: "2026-03-23T16:30:00.000Z",
        status: "confirmed",
        attendees: Array.from({ length: 11 }, (_, index) => ({
          name: `Attendee ${index}`,
          email: `a${index}@example.com`,
        })),
      },
    ];

    const slots = generateSlots({
      rules: [weekdayRule("America/Los_Angeles")],
      overrides: [],
      bookings,
      eventType: groupEvent,
      viewerTimezone: "America/Los_Angeles",
      range: { fromUtc: "2026-03-23T00:00:00.000Z", toUtc: "2026-03-24T00:00:00.000Z" },
      nowUtc: "2026-03-01T00:00:00.000Z",
    });

    expect(slots[0]).toMatchObject({ isAvailable: true, capacityRemaining: 1, capacityTotal: 12 });
  });
});

describe("timezone DST behavior", () => {
  test.each([
    ["America/Los_Angeles", "2026-03-08T02:30:00", null],
    ["Europe/Berlin", "2026-03-29T02:30:00", null],
    ["Pacific/Auckland", "2026-09-27T02:30:00", null],
  ])("skips invalid spring-forward time in %s", (timeZone, local, expected) => {
    const [date = "", time = ""] = local.split("T");
    const [year = 0, month = 0, day = 0] = date.split("-").map(Number);
    const [hour = 0, minute = 0] = time.split(":").map(Number);
    expect(localDateTimeToUtc(timeZone, { year, month, day, hour, minute })).toBe(expected);
  });

  test("chooses the earliest offset for an ambiguous fall-back time", () => {
    const date = localDateTimeToUtc("America/Los_Angeles", {
      year: 2026,
      month: 11,
      day: 1,
      hour: 1,
      minute: 30,
    });

    expect(date?.toISOString()).toBe("2026-11-01T08:30:00.000Z");
  });
});

describe("holds, tokens, and ICS", () => {
  test("creates a 90-second signed hold and verifies binding data", () => {
    const secret = "phase-4-test-secret";
    const hold = createSoftHold({
      providerId: "provider-founder",
      eventTypeId: "event-discovery",
      startUtc: "2026-03-23T16:00:00.000Z",
      endUtc: "2026-03-23T16:30:00.000Z",
      secret,
      nowUtc: "2026-03-01T00:00:00.000Z",
      ipHash: hashBinding("127.0.0.1", secret),
      uaHash: hashBinding("vitest", secret),
    });

    const payload = verifyToken(hold.publicToken, secret, Math.floor(Date.parse("2026-03-01T00:00:10.000Z") / 1000));
    expect(payload?.providerId).toBe("provider-founder");
    expect(hold.holdExpiresAt).toBe("2026-03-01T00:01:30.000Z");
  });

  test("rejects conversion after hold expiry", () => {
    const hold = createSoftHold({
      providerId: "provider-founder",
      eventTypeId: "event-discovery",
      startUtc: "2026-03-23T16:00:00.000Z",
      endUtc: "2026-03-23T16:30:00.000Z",
      secret: "secret",
      nowUtc: "2026-03-01T00:00:00.000Z",
    });

    expect(isHoldExpired(hold, "2026-03-01T00:01:31.000Z")).toBe(true);
    expect(() => transitionHold(hold, "confirmed", "2026-03-01T00:01:31.000Z")).toThrow("hold_expired");
  });

  test("generates a VCALENDAR with attendee and organizer lines", () => {
    const ics = generateIcs({
      id: "booking-1",
      startUtc: "2026-03-23T16:00:00.000Z",
      endUtc: "2026-03-23T16:30:00.000Z",
      summary: "Discovery Call",
      organizer: { name: "Combat Conversions", email: "owner@example.com" },
      attendee: { name: "Owner", email: "owner@academy.com" },
      url: "https://combatconversions.online/booking/token",
    });

    expect(ics).toContain("BEGIN:VCALENDAR");
    expect(ics).toContain("DTSTART:20260323T160000Z");
    expect(ics).toContain("ATTENDEE;CN=Owner");
    expect(calendarLinks({ startUtc: "2026-03-23T16:00:00.000Z", endUtc: "2026-03-23T16:30:00.000Z", title: "Call" }).google).toContain("calendar.google.com");
  });
});

describe("recurring, group, and waitlist helpers", () => {
  test("rolls back a recurring series when occurrence six conflicts", () => {
    const occurrences = generateRecurringOccurrences(
      "DTSTART:20260303T180000Z\nRRULE:FREQ=WEEKLY;COUNT=10",
      eventType,
      { fromUtc: "2026-03-01T00:00:00.000Z", toUtc: "2026-06-01T00:00:00.000Z" },
    );
    const conflict = findRecurringConflict(occurrences, [
      {
        id: "existing",
        startTs: occurrences[5]?.startUtc ?? "",
        endTs: occurrences[5]?.endUtc ?? "",
        status: "confirmed",
      },
    ]);

    expect(occurrences).toHaveLength(10);
    expect(conflict?.occurrence.index).toBe(5);
  });

  test("splits a group booking attendee from the parent row", () => {
    const result = splitGroupBooking(
      {
        id: "group",
        startTs: "2026-03-23T16:00:00.000Z",
        endTs: "2026-03-23T16:30:00.000Z",
        status: "confirmed",
        attendees: [
          { name: "A", email: "a@example.com" },
          { name: "B", email: "b@example.com" },
        ],
      },
      "b@example.com",
    );

    expect(result.removed?.email).toBe("b@example.com");
    expect(result.booking.attendees).toHaveLength(1);
  });

  test("claims a waitlist token only before expiry", () => {
    const result = claimWaitlistEntry(
      "claim-token",
      [
        {
          id: "wait-1",
          eventTypeId: "event",
          customerEmail: "owner@example.com",
          customerName: "Owner",
          position: 1,
          createdAt: "2026-03-01T00:00:00.000Z",
          claimToken: "claim-token",
          claimExpiresAt: "2026-03-01T00:15:00.000Z",
        },
      ],
      "2026-03-01T00:14:00.000Z",
    );

    expect(result.status).toBe("claimed");
    expect(result.nextEntries).toHaveLength(0);
  });
});
