import { NextResponse } from "next/server";
import { z } from "zod";

import { claimWaitlistEntry } from "@cc/booking-core";

const claimSchema = z.object({
  token: z.string().min(1),
});

const demoEntries = [
  {
    id: "waitlist-demo",
    eventTypeId: "event-demo",
    customerEmail: "owner@example.com",
    customerName: "Demo Owner",
    position: 1,
    createdAt: new Date().toISOString(),
    claimToken: "demo-claim-token",
    claimExpiresAt: new Date(Date.now() + 15 * 60 * 1000).toISOString(),
  },
];

export async function POST(request: Request) {
  const parsed = claimSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "invalid_payload" }, { status: 400 });

  const result = claimWaitlistEntry(parsed.data.token, demoEntries);
  if (result.status !== "claimed") return NextResponse.json({ error: "claim_expired" }, { status: 410 });
  return NextResponse.json({ entry: result.entry, claimWindowMinutes: 15 });
}
