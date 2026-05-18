import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";

import { db } from "@cc/db/client";
import { nextBestActionFeedback } from "@cc/db/schema";

import { suggestNextActionForLead } from "@/lib/crm/ai";

const feedbackSchema = z.object({
  decision: z.enum(["do_it", "edit_first", "dismiss"]),
  suggestion: z.object({
    action: z.enum(["send_email", "send_sms", "enroll_in_sequence", "book_call", "send_audit_link", "wait", "mark_lost"]),
  }).passthrough(),
  reason: z.string().optional(),
});

export async function GET(_request: NextRequest, { params }: { params: Promise<{ leadId: string }> }) {
  const { leadId } = await params;
  const suggestion = await suggestNextActionForLead(leadId);
  return NextResponse.json({ suggestion });
}

export async function POST(request: NextRequest, { params }: { params: Promise<{ leadId: string }> }) {
  const { leadId } = await params;
  const parsed = feedbackSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "invalid_payload" }, { status: 400 });
  }
  await db.insert(nextBestActionFeedback).values({
    leadId,
    action: parsed.data.suggestion.action,
    decision: parsed.data.decision,
    suggestion: parsed.data.suggestion,
    ...(parsed.data.reason ? { reason: parsed.data.reason } : {}),
  });
  return NextResponse.json({ ok: true });
}
