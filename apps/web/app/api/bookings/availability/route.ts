import { NextResponse } from "next/server";
import { z } from "zod";

import { getAvailability } from "@/lib/booking/store";

const querySchema = z.object({
  providerSlug: z.string().min(1),
  eventTypeSlug: z.string().min(1),
  from: z.string().datetime(),
  to: z.string().datetime(),
  viewerTz: z.string().min(1),
});

export async function GET(request: Request) {
  const url = new URL(request.url);
  const parsed = querySchema.safeParse(Object.fromEntries(url.searchParams.entries()));
  if (!parsed.success) {
    return NextResponse.json({ error: "invalid_query", details: parsed.error.flatten() }, { status: 400 });
  }

  const slots = await getAvailability({
    providerSlug: parsed.data.providerSlug,
    eventTypeSlug: parsed.data.eventTypeSlug,
    fromUtc: parsed.data.from,
    toUtc: parsed.data.to,
    viewerTimezone: parsed.data.viewerTz,
  });

  return NextResponse.json(
    { slots },
    {
      headers: {
        "Cache-Control": "private, max-age=10",
      },
    },
  );
}
