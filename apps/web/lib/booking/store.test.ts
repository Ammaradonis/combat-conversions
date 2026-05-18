import { describe, expect, test } from "vitest";

import { confirmBooking, getAvailability, holdBookingSlot, subscribeAvailability } from "./store";

describe("Phase 4 booking store", () => {
  test("creates a soft hold that removes the slot from later availability", async () => {
    const range = nextWeekdayRange();
    const before = await getAvailability({
      providerSlug: "founder",
      eventTypeSlug: "discovery-call",
      viewerTimezone: "Europe/Berlin",
      ...range,
    });
    const first = before.find((slot) => slot.isAvailable);
    expect(first).toBeTruthy();

    const hold = await holdBookingSlot({
      providerSlug: "founder",
      eventTypeSlug: "discovery-call",
      startUtc: first!.startUtc,
      endUtc: first!.endUtc,
      viewerTimezone: "Europe/Berlin",
      ip: "127.0.0.1",
      userAgent: "vitest",
    });

    expect(hold.status).toBe("holding");
    const after = await getAvailability({
      providerSlug: "founder",
      eventTypeSlug: "discovery-call",
      viewerTimezone: "Europe/Berlin",
      ...range,
    });
    expect(after.find((slot) => slot.startUtc === first!.startUtc)?.isAvailable).toBe(false);
  });

  test("publishes availabilityChanged and confirms an existing hold with reminders and ICS", async () => {
    const events: string[] = [];
    const unsubscribe = subscribeAvailability((event) => events.push(event.event));
    const range = nextWeekdayRange(1);
    const [slot] = (
      await getAvailability({
        providerSlug: "founder",
        eventTypeSlug: "discovery-call",
        viewerTimezone: "Europe/Berlin",
        ...range,
      })
    ).filter((item) => item.isAvailable);
    expect(slot).toBeTruthy();
    const hold = await holdBookingSlot({
      providerSlug: "founder",
      eventTypeSlug: "discovery-call",
      startUtc: slot!.startUtc,
      endUtc: slot!.endUtc,
      viewerTimezone: "Europe/Berlin",
    });
    const result = await confirmBooking({
      providerSlug: "founder",
      eventTypeSlug: "discovery-call",
      holdToken: hold.publicToken,
      startUtc: hold.startUtc,
      endUtc: hold.endUtc,
      customerName: "Demo Owner",
      customerEmail: "owner@example.com",
      customerTimezone: "Europe/Berlin",
    });
    unsubscribe();

    expect(events).toContain("availabilityChanged");
    expect(result.booking.status).toBe("confirmed");
    expect(result.ics).toContain("BEGIN:VCALENDAR");
    expect(result.notifications.map((item) => item.kind)).toEqual(expect.arrayContaining(["confirmation_email", "reminder_24h", "reminder_1h"]));
  });
});

function nextWeekdayRange(offsetDays = 0) {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + 1 + offsetDays);
  while (date.getUTCDay() === 0 || date.getUTCDay() === 6) {
    date.setUTCDate(date.getUTCDate() + 1);
  }
  const from = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  const to = new Date(from);
  to.setUTCDate(to.getUTCDate() + 1);
  return { fromUtc: from.toISOString(), toUtc: to.toISOString() };
}
