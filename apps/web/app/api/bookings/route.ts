import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { z } from "zod";

import { db } from "@cc/db/client";
import { leads } from "@cc/db/schema";

import { confirmBooking } from "@/lib/booking/store";
import { createActivityAndRecomputeScore } from "@/lib/crm/leads";

const bookingSchema = z.object({
  providerSlug: z.string().min(1),
  eventTypeSlug: z.string().min(1),
  holdToken: z.string().optional(),
  startUtc: z.string().datetime(),
  endUtc: z.string().datetime(),
  customerName: z.string().min(2),
  customerEmail: z.string().email(),
  customerPhone: z.string().optional().nullable(),
  customerTimezone: z.string().min(1),
  attendees: z
    .array(z.object({ name: z.string(), email: z.string().email(), phone: z.string().optional(), timezone: z.string().optional() }))
    .optional(),
});

export async function POST(request: Request) {
  const parsed = bookingSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "invalid_payload", details: parsed.error.flatten() }, { status: 400 });
  }

  try {
    const attendees = parsed.data.attendees?.map((attendee) => ({
      name: attendee.name,
      email: attendee.email,
      ...(attendee.phone ? { phone: attendee.phone } : {}),
      ...(attendee.timezone ? { timezone: attendee.timezone } : {}),
    }));
    const result = await confirmBooking({
      providerSlug: parsed.data.providerSlug,
      eventTypeSlug: parsed.data.eventTypeSlug,
      ...(parsed.data.holdToken ? { holdToken: parsed.data.holdToken } : {}),
      startUtc: parsed.data.startUtc,
      endUtc: parsed.data.endUtc,
      customerName: parsed.data.customerName,
      customerEmail: parsed.data.customerEmail,
      ...(parsed.data.customerPhone ? { customerPhone: parsed.data.customerPhone } : {}),
      customerTimezone: parsed.data.customerTimezone,
      ...(attendees ? { attendees } : {}),
    });
    await recordBookedCallActivity({
      email: parsed.data.customerEmail,
      name: parsed.data.customerName,
      bookingId: result.booking.id,
      startUtc: new Date(result.booking.startTs).toISOString(),
      ...(parsed.data.customerPhone ? { phone: parsed.data.customerPhone } : {}),
    });
    return NextResponse.json({
      booking: {
        id: result.booking.id,
        publicToken: result.booking.publicToken,
        status: result.booking.status,
        startTs: result.booking.startTs,
        endTs: result.booking.endTs,
      },
      ics: result.ics,
      links: result.links,
      checkoutUrl: result.checkoutUrl,
      notifications: result.notifications,
    });
  } catch (error) {
    if (error instanceof Error && error.message === "slot_taken") {
      return NextResponse.json({ error: "slot_taken" }, { status: 409 });
    }
    if (error instanceof Error && error.message === "hold_expired") {
      return NextResponse.json({ error: "hold_expired" }, { status: 409 });
    }
    return NextResponse.json({ error: "booking_failed" }, { status: 500 });
  }
}

async function recordBookedCallActivity(input: {
  email: string;
  name: string;
  phone?: string;
  bookingId: string;
  startUtc: string;
}) {
  const existing = await db
    .select()
    .from(leads)
    .where(eq(leads.email, input.email))
    .orderBy(desc(leads.createdAt))
    .limit(1);
  let leadId = existing[0]?.id;
  if (!leadId) {
    const rows = await db
      .insert(leads)
      .values({
        email: input.email,
        name: input.name,
        ...(input.phone ? { phone: input.phone } : {}),
        source: "booking",
        ownerEmail: process.env.CRM_OWNER_EMAIL ?? "alkhdrmamwn45@gmail.com",
      })
      .returning();
    leadId = rows[0]?.id;
  }
  if (!leadId) return;
  await createActivityAndRecomputeScore({
    leadId,
    type: "call_booked",
    data: { bookingId: input.bookingId, startUtc: input.startUtc },
  });
}
