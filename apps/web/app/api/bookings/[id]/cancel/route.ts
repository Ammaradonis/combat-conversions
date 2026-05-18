import { NextResponse } from "next/server";
import { z } from "zod";

import { cancelBooking } from "@/lib/booking/store";

const cancelSchema = z.object({
  token: z.string().min(1),
  reason: z.string().optional(),
});

export async function POST(request: Request) {
  const parsed = cancelSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "invalid_payload" }, { status: 400 });

  const booking = await cancelBooking(parsed.data.token, parsed.data.reason);
  if (!booking) return NextResponse.json({ error: "not_found" }, { status: 404 });

  return NextResponse.json({ booking });
}
