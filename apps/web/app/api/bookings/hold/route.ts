import { NextResponse } from "next/server";
import { z } from "zod";

import { holdBookingSlot } from "@/lib/booking/store";

const holdSchema = z.object({
  providerSlug: z.string().min(1),
  eventTypeSlug: z.string().min(1),
  startUtc: z.string().datetime(),
  endUtc: z.string().datetime(),
  viewerTimezone: z.string().min(1),
});

export async function POST(request: Request) {
  const parsed = holdSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "invalid_payload", details: parsed.error.flatten() }, { status: 400 });
  }

  try {
    const hold = await holdBookingSlot({
      ...parsed.data,
      ip: request.headers.get("x-forwarded-for") ?? "local",
      userAgent: request.headers.get("user-agent") ?? "unknown",
    });
    return NextResponse.json({ hold });
  } catch (error) {
    if (error instanceof Error && error.message === "slot_taken") {
      return NextResponse.json({ error: "slot_taken" }, { status: 409 });
    }
    return NextResponse.json({ error: "hold_failed" }, { status: 500 });
  }
}
