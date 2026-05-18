import { NextResponse } from "next/server";
import { z } from "zod";

import { findRecurringConflict, generateRecurringOccurrences } from "@cc/booking-core";

const recurringSchema = z.object({
  rrule: z.string().min(1),
  durationMinutes: z.number().int().positive().default(30),
  range: z.object({ fromUtc: z.string().datetime(), toUtc: z.string().datetime() }),
  existingConflictStartUtc: z.string().datetime().optional(),
});

export async function POST(request: Request) {
  const parsed = recurringSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "invalid_payload" }, { status: 400 });

  const occurrences = generateRecurringOccurrences(
    parsed.data.rrule,
    { durationMinutes: parsed.data.durationMinutes },
    parsed.data.range,
  );
  const conflict = parsed.data.existingConflictStartUtc
    ? findRecurringConflict(occurrences, [
        {
          id: "existing-conflict",
          startTs: parsed.data.existingConflictStartUtc,
          endTs: new Date(Date.parse(parsed.data.existingConflictStartUtc) + parsed.data.durationMinutes * 60 * 1000).toISOString(),
          status: "confirmed",
        },
      ])
    : null;

  if (conflict) {
    return NextResponse.json({ error: "series_conflict", conflict }, { status: 409 });
  }

  return NextResponse.json({ occurrences, materialized: occurrences.length });
}
