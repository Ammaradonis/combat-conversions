import { and, desc, eq, gte } from "drizzle-orm";

import { dbReplica } from "@cc/db/client";
import {
  activities,
  deals,
  emailTemplates,
  emailThreads,
  intentTimelineExplanations,
  leadBeltPromotions,
  leadIntelligence,
  leads,
  pipelineStages,
  pipelines,
  sequenceEdges,
  sequenceNodes,
  sequences,
  tasks,
} from "@cc/db/schema";
import { leadBeltForScore } from "@cc/crm-core";

export async function getPipelineBoard() {
  const pipelineRows = await dbReplica.select().from(pipelines).where(eq(pipelines.isActive, true)).limit(1);
  const pipeline = pipelineRows[0];
  if (!pipeline) return { pipeline: null, columns: [] };

  const [stageRows, dealRows, leadRows] = await Promise.all([
    dbReplica
      .select()
      .from(pipelineStages)
      .where(eq(pipelineStages.pipelineId, pipeline.id))
      .orderBy(pipelineStages.sortOrder),
    dbReplica
      .select()
      .from(deals)
      .where(and(eq(deals.pipelineId, pipeline.id), eq(deals.status, "open")))
      .orderBy(desc(deals.updatedAt)),
    dbReplica.select().from(leads),
  ]);

  const leadsById = new Map(leadRows.map((lead) => [lead.id, lead]));
  return {
    pipeline,
    columns: stageRows.map((stage) => ({
      stage,
      deals: dealRows
        .filter((deal) => deal.stageId === stage.id)
        .map((deal) => ({ deal, lead: leadsById.get(deal.leadId) ?? null })),
    })),
  };
}

export async function getLeadDetail(leadId: string) {
  const leadRows = await dbReplica.select().from(leads).where(eq(leads.id, leadId)).limit(1);
  const lead = leadRows[0];
  if (!lead) return null;
  const [
    activityRows,
    taskRows,
    dealRows,
    threadRows,
    intelligenceRows,
    beltRows,
    explanationRows,
    templateRows,
  ] = await Promise.all([
    dbReplica
      .select()
      .from(activities)
      .where(eq(activities.leadId, leadId))
      .orderBy(desc(activities.createdAt))
      .limit(100),
    dbReplica.select().from(tasks).where(eq(tasks.leadId, leadId)).orderBy(desc(tasks.createdAt)).limit(20),
    dbReplica.select().from(deals).where(eq(deals.leadId, leadId)).orderBy(desc(deals.updatedAt)).limit(10),
    dbReplica
      .select()
      .from(emailThreads)
      .where(eq(emailThreads.leadId, leadId))
      .orderBy(desc(emailThreads.lastMessageAt))
      .limit(10),
    dbReplica.select().from(leadIntelligence).where(eq(leadIntelligence.leadId, leadId)).limit(1),
    dbReplica
      .select()
      .from(leadBeltPromotions)
      .where(eq(leadBeltPromotions.leadId, leadId))
      .orderBy(desc(leadBeltPromotions.createdAt))
      .limit(10),
    dbReplica
      .select()
      .from(intentTimelineExplanations)
      .where(eq(intentTimelineExplanations.leadId, leadId))
      .orderBy(desc(intentTimelineExplanations.generatedAt))
      .limit(1),
    dbReplica
      .select()
      .from(emailTemplates)
      .where(eq(emailTemplates.isActive, true))
      .orderBy(emailTemplates.name),
  ]);

  return {
    lead,
    belt: leadBeltForScore(lead.score),
    activities: activityRows,
    tasks: taskRows,
    deals: dealRows,
    threads: threadRows,
    intelligence: intelligenceRows[0] ?? null,
    beltPromotions: beltRows,
    intentExplanation: explanationRows[0] ?? null,
    emailTemplates: templateRows,
  };
}

export async function getReportsDashboard() {
  const since = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000);
  const [leadRows, activityRows, openDeals, wonDeals] = await Promise.all([
    dbReplica.select().from(leads).where(gte(leads.createdAt, since)),
    dbReplica.select().from(activities).where(gte(activities.createdAt, since)),
    dbReplica.select().from(deals).where(eq(deals.status, "open")),
    dbReplica.select().from(deals).where(eq(deals.status, "won")),
  ]);

  const leadsByDay = countBy(leadRows, (lead) => lead.createdAt.toISOString().slice(0, 10));
  const leadsBySource = countBy(leadRows, (lead) => lead.source);
  const leadsByNiche = countBy(leadRows, (lead) => lead.niche ?? "unknown");
  const formSubmits = activityRows.filter((activity) => activity.type === "form_submit").length;
  const callBooked = activityRows.filter((activity) => activity.type === "call_booked").length;
  const comparator = activityRows.filter((activity) => activity.type === "comparator_drag").length;

  return {
    totals: {
      leads: leadRows.length,
      openDeals: openDeals.length,
      wonDeals: wonDeals.length,
      conversionRate: formSubmits ? callBooked / formSubmits : 0,
    },
    leadsByDay,
    leadsBySource,
    leadsByNiche,
    funnel: [
      { label: "Landing", value: activityRows.filter((activity) => activity.type === "page_view").length },
      { label: "Comparator", value: comparator },
      { label: "Form", value: formSubmits },
      { label: "Call booked", value: callBooked },
    ],
  };
}

export async function getSequenceAdmin(sequenceId: string) {
  const sequenceRows = await dbReplica.select().from(sequences).where(eq(sequences.id, sequenceId)).limit(1);
  const sequence = sequenceRows[0];
  if (!sequence) return null;
  const [nodeRows, edgeRows] = await Promise.all([
    dbReplica.select().from(sequenceNodes).where(eq(sequenceNodes.sequenceId, sequenceId)),
    dbReplica.select().from(sequenceEdges).where(eq(sequenceEdges.sequenceId, sequenceId)),
  ]);
  return {
    sequence,
    graph: {
      nodes: nodeRows.map((node) => ({
        id: node.id,
        kind: node.kind,
        ...(node.label ? { label: node.label } : {}),
        config: asRecord(node.config),
        position: parsePosition(node.position),
      })),
      edges: edgeRows.map((edge) => ({
        id: edge.id,
        fromNodeId: edge.fromNodeId,
        toNodeId: edge.toNodeId,
        ...(isBranchLabel(edge.branchLabel) ? { branchLabel: edge.branchLabel } : {}),
      })),
    },
  };
}

function isBranchLabel(value: string | null): value is "yes" | "no" | "default" | "a" | "b" {
  return value === "yes" || value === "no" || value === "default" || value === "a" || value === "b";
}

export async function getFirstActiveSequence() {
  const rows = await dbReplica.select().from(sequences).where(eq(sequences.isActive, true)).limit(1);
  return rows[0] ?? null;
}

function countBy<T>(rows: T[], keyFor: (row: T) => string) {
  const counts = new Map<string, number>();
  for (const row of rows) {
    const key = keyFor(row);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([label, value]) => ({ label, value }))
    .sort((a, b) => b.value - a.value);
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
