import { NextResponse } from "next/server";
import { z } from "zod";

import { startSequenceRun, walkSequenceRun } from "@/lib/sequences/runtime";

const schema = z.object({ leadId: z.string().uuid() });

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "invalid_payload" }, { status: 400 });
  const run = await startSequenceRun(id, parsed.data.leadId);
  const result = await walkSequenceRun(run.id, { testMode: true });
  return NextResponse.json({ runId: run.id, result });
}
