import { NextResponse } from "next/server";

import { summarizeEmailThread } from "@/lib/crm/ai";

export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const summary = await summarizeEmailThread(id);
  return NextResponse.json({ summary });
}
