import { NextResponse, type NextRequest } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";

import { db } from "@cc/db/client";
import { activities, deals } from "@cc/db/schema";

import { publishCrmEvent } from "@/lib/crm/events";

const schema = z.object({ stageId: z.string().uuid() });

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "invalid_payload" }, { status: 400 });
  }
  const rows = await db
    .update(deals)
    .set({ stageId: parsed.data.stageId, updatedAt: new Date() })
    .where(eq(deals.id, id))
    .returning();
  const deal = rows[0];
  if (!deal) return NextResponse.json({ error: "deal_not_found" }, { status: 404 });
  await db.insert(activities).values({
    leadId: deal.leadId,
    dealId: deal.id,
    type: "deal_stage_changed",
    data: { stageId: parsed.data.stageId },
  });
  publishCrmEvent({ type: "deal.moved", dealId: deal.id, stageId: parsed.data.stageId });
  return NextResponse.json({ deal: { id: deal.id, stageId: deal.stageId } });
}
