import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";

import { sequenceGraphSchema, validateSequenceGraph } from "@cc/crm-core";
import { db } from "@cc/db/client";
import { sequenceEdges, sequenceNodes } from "@cc/db/schema";

import { getSequenceAdmin } from "@/lib/crm/admin-queries";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const sequence = await getSequenceAdmin(id);
  if (!sequence) return NextResponse.json({ error: "sequence_not_found" }, { status: 404 });
  return NextResponse.json(sequence);
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const parsed = sequenceGraphSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "invalid_graph", details: parsed.error.flatten() }, { status: 400 });
  }
  const validation = validateSequenceGraph(parsed.data);
  if (!validation.ok) {
    return NextResponse.json({ error: "invalid_graph", details: validation.errors }, { status: 400 });
  }

  await db.delete(sequenceEdges).where(eq(sequenceEdges.sequenceId, id));
  await db.delete(sequenceNodes).where(eq(sequenceNodes.sequenceId, id));
  if (parsed.data.nodes.length > 0) {
    await db.insert(sequenceNodes).values(
      parsed.data.nodes.map((node) => ({
        id: node.id,
        sequenceId: id,
        kind: node.kind,
        ...(node.label ? { label: node.label } : {}),
        config: node.config,
        position: node.position,
      })),
    );
  }
  if (parsed.data.edges.length > 0) {
    await db.insert(sequenceEdges).values(
      parsed.data.edges.map((edge) => ({
        ...(edge.id ? { id: edge.id } : {}),
        sequenceId: id,
        fromNodeId: edge.fromNodeId,
        toNodeId: edge.toNodeId,
        ...(edge.branchLabel ? { branchLabel: edge.branchLabel } : {}),
      })),
    );
  }

  return NextResponse.json({ ok: true, entryNodeId: validation.entryNodeId });
}
