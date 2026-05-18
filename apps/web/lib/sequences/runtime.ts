import { and, eq } from "drizzle-orm";

import { previewSequenceGraph, shouldPauseRun, type SequenceGraph } from "@cc/crm-core";
import { db } from "@cc/db/client";
import {
  activities,
  leads,
  sequenceEdges,
  sequenceNodes,
  sequenceRuns,
  sequences,
  sequenceStepLogs,
  tasks,
} from "@cc/db/schema";

import { renderStoredTemplate, sendLeadEmail } from "@/lib/crm/email";
import { sendSms } from "@/lib/crm/sms";

export async function loadSequenceGraph(sequenceId: string): Promise<SequenceGraph> {
  const [nodes, edges] = await Promise.all([
    db.select().from(sequenceNodes).where(eq(sequenceNodes.sequenceId, sequenceId)),
    db.select().from(sequenceEdges).where(eq(sequenceEdges.sequenceId, sequenceId)),
  ]);
  return {
    nodes: nodes.map((node) => ({
      id: node.id,
      kind: node.kind,
      ...(node.label ? { label: node.label } : {}),
      config: asRecord(node.config),
      position: parsePosition(node.position),
    })),
    edges: edges.map((edge) => ({
      id: edge.id,
      fromNodeId: edge.fromNodeId,
      toNodeId: edge.toNodeId,
      ...(edge.branchLabel ? { branchLabel: edge.branchLabel as "yes" | "no" | "default" | "a" | "b" } : {}),
    })),
  };
}

export async function startSequenceRun(sequenceId: string, leadId: string) {
  const graph = await loadSequenceGraph(sequenceId);
  const firstStep = previewSequenceGraph(graph)[0];
  if (!firstStep) throw new Error("sequence_empty");
  const rows = await db
    .insert(sequenceRuns)
    .values({ sequenceId, leadId, currentNodeId: firstStep.nodeId, status: "running" })
    .returning();
  const run = rows[0];
  if (!run) throw new Error("sequence_run_insert_failed");
  return run;
}

export async function walkSequenceRun(runId: string, opts: { testMode?: boolean } = {}) {
  const runRows = await db.select().from(sequenceRuns).where(eq(sequenceRuns.id, runId)).limit(1);
  const run = runRows[0];
  if (!run) throw new Error("sequence_run_not_found");

  const sequenceRows = await db.select().from(sequences).where(eq(sequences.id, run.sequenceId)).limit(1);
  const sequence = sequenceRows[0];
  if (!sequence || shouldPauseRun(sequence.isActive, run.status)) return { status: run.status };

  const graph = await loadSequenceGraph(run.sequenceId);
  const steps = previewSequenceGraph(graph);
  const currentIndex = Math.max(0, steps.findIndex((step) => step.nodeId === run.currentNodeId));
  const leadRows = await db.select().from(leads).where(eq(leads.id, run.leadId)).limit(1);
  const lead = leadRows[0];
  if (!lead) throw new Error("lead_not_found");

  for (const step of steps.slice(currentIndex)) {
    const alreadyLogged = await db
      .select()
      .from(sequenceStepLogs)
      .where(and(eq(sequenceStepLogs.runId, run.id), eq(sequenceStepLogs.nodeId, step.nodeId), eq(sequenceStepLogs.attempt, 1)))
      .limit(1);
    if (alreadyLogged[0]) continue;

    const node = graph.nodes.find((item) => item.id === step.nodeId);
    if (!node) continue;
    const output = await executeNode({ runId, lead, node, testMode: opts.testMode ?? false });
    await db.insert(sequenceStepLogs).values({
      runId,
      nodeId: step.nodeId,
      attempt: 1,
      status: "completed",
      output,
    });
    await db
      .update(sequenceRuns)
      .set({ currentNodeId: step.nodeId, lastStepAt: new Date() })
      .where(eq(sequenceRuns.id, runId));
  }

  await db
    .update(sequenceRuns)
    .set({ status: "completed", lastStepAt: new Date() })
    .where(eq(sequenceRuns.id, runId));
  return { status: "completed" as const };
}

async function executeNode(input: {
  runId: string;
  lead: typeof leads.$inferSelect;
  node: SequenceGraph["nodes"][number];
  testMode: boolean;
}) {
  if (input.node.kind === "wait") {
    return { skippedWait: input.testMode, delay: input.node.config.delay ?? input.node.config.until };
  }
  if (input.node.kind !== "action") {
    return { kind: input.node.kind };
  }

  const action = String(input.node.config.action ?? "");
  if (action === "send_email") {
    const templateSlug = String(input.node.config.templateSlug ?? "lead-autoresponder");
    const rendered = await renderStoredTemplate(templateSlug, {
      name: input.lead.name,
      email: input.lead.email,
      currentSiteUrl: input.lead.currentSiteUrl,
    });
    if (!input.testMode) {
      await sendLeadEmail({ leadId: input.lead.id, to: input.lead.email, ...rendered });
    }
    return { action, templateSlug, sent: !input.testMode };
  }

  if (action === "send_sms") {
    const body = String(input.node.config.body ?? "Quick follow-up from Combat Conversions.");
    if (!input.testMode && input.lead.phone) {
      await sendSms({ leadId: input.lead.id, to: input.lead.phone, body });
    }
    return { action, sent: !input.testMode && Boolean(input.lead.phone) };
  }

  if (action === "create_task") {
    const title = String(input.node.config.title ?? "Follow up with lead");
    if (!input.testMode) {
      await db.insert(tasks).values({ leadId: input.lead.id, title, description: String(input.node.config.description ?? "") });
    }
    return { action, title };
  }

  if (action === "push_activity") {
    if (!input.testMode) {
      await db.insert(activities).values({
        leadId: input.lead.id,
        type: "sequence_step",
        data: { runId: input.runId, nodeId: input.node.id },
      });
    }
    return { action };
  }

  return { action: action || "noop" };
}

function asRecord(value: unknown): Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

function parsePosition(value: unknown) {
  const record = asRecord(value);
  return {
    x: typeof record.x === "number" ? record.x : 0,
    y: typeof record.y === "number" ? record.y : 0,
  };
}
