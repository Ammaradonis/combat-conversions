import { NextResponse } from "next/server";
import { z } from "zod";

import { db } from "@cc/db/client";
import { interactionEvents } from "@cc/db/schema";

const telemetrySchema = z.object({
  eventName: z.string().min(1),
  projectId: z.string().min(1),
  sessionId: z.string().min(1),
  side: z.enum(["old", "new", "live"]).optional(),
  x: z.number().optional(),
  y: z.number().optional(),
  ratio: z.number().optional(),
  scrollRatio: z.number().optional(),
  dividerRatio: z.number().optional(),
  viewport: z.record(z.unknown()).optional(),
  data: z.record(z.unknown()).optional(),
}).passthrough();

const uuidSchema = z.string().uuid();

export async function POST(request: Request) {
  const parsed = telemetrySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: "Invalid telemetry payload." }, { status: 400 });
  }

  const input = parsed.data;
  const scrollRatio = input.scrollRatio ?? input.ratio;
  if (uuidSchema.safeParse(input.projectId).success) {
    await db
      .insert(interactionEvents)
      .values({
        projectId: input.projectId,
        sessionId: input.sessionId,
        side: input.side ?? "old",
        eventType: input.eventName,
        x: input.x === undefined ? null : Math.round(input.x),
        y: input.y === undefined ? null : Math.round(input.y),
        scrollRatio: scrollRatio === undefined ? null : String(scrollRatio),
        dividerRatio: input.dividerRatio === undefined ? null : String(input.dividerRatio),
        viewport: input.viewport ?? {},
        data: input.data ?? input,
      })
      .catch(() => undefined);
  }

  return NextResponse.json({ ok: true });
}
