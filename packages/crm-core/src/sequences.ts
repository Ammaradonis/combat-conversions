import { z } from "zod";

export const sequenceNodeKindSchema = z.enum(["trigger", "wait", "condition", "action", "branch"]);
export const sequenceRunStatusSchema = z.enum(["running", "paused", "completed", "errored"]);

export const sequenceNodeSchema = z.object({
  id: z.string().min(1),
  kind: sequenceNodeKindSchema,
  label: z.string().min(1).optional(),
  config: z.record(z.unknown()).default({}),
  position: z.object({ x: z.number(), y: z.number() }).default({ x: 0, y: 0 }),
});

export const sequenceEdgeSchema = z.object({
  id: z.string().min(1).optional(),
  fromNodeId: z.string().min(1),
  toNodeId: z.string().min(1),
  branchLabel: z.enum(["yes", "no", "default", "a", "b"]).optional(),
});

export const sequenceGraphSchema = z.object({
  nodes: z.array(sequenceNodeSchema).min(1).max(200),
  edges: z.array(sequenceEdgeSchema).max(400),
});

export type SequenceNodeKind = z.infer<typeof sequenceNodeKindSchema>;
export type SequenceRunStatus = z.infer<typeof sequenceRunStatusSchema>;
export type SequenceNode = z.infer<typeof sequenceNodeSchema>;
export type SequenceEdge = z.infer<typeof sequenceEdgeSchema>;
export type SequenceGraph = z.infer<typeof sequenceGraphSchema>;

export type SequenceValidationResult =
  | { ok: true; entryNodeId: string }
  | { ok: false; errors: string[] };

export type SequencePreviewStep = {
  nodeId: string;
  kind: SequenceNodeKind;
  label: string;
  skippedWait: boolean;
};

export const MAX_SEQUENCE_STEPS_PER_RUN = 200;

export function validateSequenceGraph(input: SequenceGraph): SequenceValidationResult {
  const parsed = sequenceGraphSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, errors: parsed.error.issues.map((issue) => issue.message) };
  }

  const graph = parsed.data;
  const errors: string[] = [];
  const nodes = new Map(graph.nodes.map((node) => [node.id, node]));
  const triggerNodes = graph.nodes.filter((node) => node.kind === "trigger");

  if (triggerNodes.length !== 1) {
    errors.push("A sequence must have exactly one trigger node.");
  }

  for (const edge of graph.edges) {
    if (!nodes.has(edge.fromNodeId)) errors.push(`Edge references missing source node ${edge.fromNodeId}.`);
    if (!nodes.has(edge.toNodeId)) errors.push(`Edge references missing target node ${edge.toNodeId}.`);
  }

  const cycle = findCycle(graph);
  if (cycle) {
    errors.push(`Sequence graph contains a cycle: ${cycle.join(" -> ")}.`);
  }

  if (errors.length > 0) return { ok: false, errors };
  return { ok: true, entryNodeId: triggerNodes[0]?.id ?? graph.nodes[0]?.id ?? "" };
}

export function previewSequenceGraph(input: SequenceGraph): SequencePreviewStep[] {
  const validation = validateSequenceGraph(input);
  if (!validation.ok) {
    throw new Error(validation.errors.join(" "));
  }

  const nodes = new Map(input.nodes.map((node) => [node.id, node]));
  const edgesBySource = groupEdgesBySource(input.edges);
  const steps: SequencePreviewStep[] = [];
  let currentId: string | undefined = validation.entryNodeId;

  while (currentId && steps.length < MAX_SEQUENCE_STEPS_PER_RUN) {
    const node = nodes.get(currentId);
    if (!node) break;
    steps.push({
      nodeId: node.id,
      kind: node.kind,
      label: node.label ?? defaultNodeLabel(node),
      skippedWait: node.kind === "wait",
    });
    const nextEdge = choosePreviewEdge(edgesBySource.get(node.id) ?? []);
    currentId = nextEdge?.toNodeId;
  }

  return steps;
}

export function stepLogKey(runId: string, nodeId: string, attempt: number): string {
  return `${runId}:${nodeId}:${attempt}`;
}

export function shouldPauseRun(sequenceIsActive: boolean, status: SequenceRunStatus): boolean {
  return !sequenceIsActive || status === "paused" || status === "completed" || status === "errored";
}

function groupEdgesBySource(edges: SequenceEdge[]): Map<string, SequenceEdge[]> {
  const grouped = new Map<string, SequenceEdge[]>();
  for (const edge of edges) {
    const list = grouped.get(edge.fromNodeId) ?? [];
    list.push(edge);
    grouped.set(edge.fromNodeId, list);
  }
  return grouped;
}

function choosePreviewEdge(edges: SequenceEdge[]): SequenceEdge | undefined {
  return (
    edges.find((edge) => edge.branchLabel === "yes") ??
    edges.find((edge) => edge.branchLabel === "default") ??
    edges[0]
  );
}

function findCycle(graph: SequenceGraph): string[] | null {
  const edgesBySource = groupEdgesBySource(graph.edges);
  const visiting = new Set<string>();
  const visited = new Set<string>();
  const path: string[] = [];

  function visit(nodeId: string): string[] | null {
    if (visiting.has(nodeId)) {
      const start = path.indexOf(nodeId);
      return [...path.slice(Math.max(0, start)), nodeId];
    }
    if (visited.has(nodeId)) return null;

    visiting.add(nodeId);
    path.push(nodeId);
    for (const edge of edgesBySource.get(nodeId) ?? []) {
      const cycle = visit(edge.toNodeId);
      if (cycle) return cycle;
    }
    path.pop();
    visiting.delete(nodeId);
    visited.add(nodeId);
    return null;
  }

  for (const node of graph.nodes) {
    const cycle = visit(node.id);
    if (cycle) return cycle;
  }
  return null;
}

function defaultNodeLabel(node: SequenceNode): string {
  const action = typeof node.config.action === "string" ? node.config.action : undefined;
  const trigger = typeof node.config.trigger === "string" ? node.config.trigger : undefined;
  return action ?? trigger ?? node.kind;
}
