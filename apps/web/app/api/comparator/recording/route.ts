import { createHmac } from "node:crypto";

import { NextResponse } from "next/server";
import { z } from "zod";

import { db } from "@cc/db/client";
import { comparatorRecordings } from "@cc/db/schema";

import { serverEnv } from "@/lib/env";

const uuidSchema = z.string().uuid();

const recordingSchema = z.object({
  projectId: z.string().min(1),
  sessionId: z.string().min(1),
  leadId: z.string().uuid().optional(),
  consentLogId: z.string().uuid().optional(),
  recordingId: z.string().optional(),
  events: z.array(z.unknown()).default([]),
  durationMs: z.number().int().nonnegative().default(0),
});

export async function POST(request: Request) {
  const parsed = recordingSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: "Invalid recording payload." }, { status: 400 });
  }

  const input = parsed.data;
  const recordingId = input.recordingId ?? `${input.projectId}-${input.sessionId}`;
  const storageKey = `recordings/${input.projectId}/${input.sessionId}/${Date.now()}.json.zst`;
  const payload = JSON.stringify({ recordingId, storageKey, events: input.events });
  const secret = serverEnv.PAYLOAD_SECRET ?? "local-comparator-recording-secret";
  const hmacSha256 = createHmac("sha256", secret).update(payload).digest("hex");

  if (uuidSchema.safeParse(input.projectId).success) {
    await db
      .insert(comparatorRecordings)
      .values({
        projectId: input.projectId,
        leadId: input.leadId,
        consentLogId: input.consentLogId,
        sessionId: input.sessionId,
        recordingId,
        storageKey,
        chunkCount: 1,
        durationMs: input.durationMs,
        hmacSha256,
        events: input.events.slice(0, 500),
        expiresAt: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
      })
      .catch(() => undefined);
  }

  return NextResponse.json({ ok: true, recordingId, storageKey, hmacSha256 });
}
