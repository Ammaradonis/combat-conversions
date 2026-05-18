import { NextResponse } from "next/server";
import { z } from "zod";

import { rescheduleBooking } from "@/lib/booking/store";

const rescheduleSchema = z.object({
  token: z.string().min(1),
  startUtc: z.string().datetime(),
  endUtc: z.string().datetime(),
  customerTimezone: z.string().min(1),
});

export async function POST(request: Request) {
  const parsed = rescheduleSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "invalid_payload" }, { status: 400 });

  try {
    const booking = await rescheduleBooking(parsed.data);
    if (!booking) return NextResponse.json({ error: "not_found" }, { status: 404 });
    return NextResponse.json({ booking });
  } catch (error) {
    if (error instanceof Error && error.message === "slot_taken") {
      return NextResponse.json({ error: "slot_taken" }, { status: 409 });
    }
    return NextResponse.json({ error: "reschedule_failed" }, { status: 500 });
  }
}
