"use client";

import * as React from "react";

import { Button, Input, Select, Textarea, toast } from "@cc/ui";

import { previewSequenceGraph, validateSequenceGraph, type SequenceGraph, type SequenceNodeKind } from "@cc/crm-core";

const NODE_KINDS: SequenceNodeKind[] = ["trigger", "wait", "condition", "action", "branch"];

export function SequenceBuilder({ sequenceId, initialGraph }: { sequenceId: string; initialGraph: SequenceGraph }) {
  const [graph, setGraph] = React.useState<SequenceGraph>(initialGraph);
  const [selectedNodeId, setSelectedNodeId] = React.useState<string | null>(initialGraph.nodes[0]?.id ?? null);
  const validation = validateSequenceGraph(graph);
  const preview = validation.ok ? previewSequenceGraph(graph) : [];
  const selected = graph.nodes.find((node) => node.id === selectedNodeId) ?? graph.nodes[0] ?? null;

  async function save() {
    const response = await fetch(`/api/crm/sequences/${sequenceId}/graph`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(graph),
    });
    if (!response.ok) {
      const payload = await response.json();
      toast({ title: "Sequence not saved", description: JSON.stringify(payload.details ?? payload.error), intent: "destructive" });
      return;
    }
    toast({ title: "Sequence saved", intent: "success" });
  }

  function addNode(kind: SequenceNodeKind) {
    const node = {
      id: crypto.randomUUID(),
      kind,
      label: `${kind} node`,
      config: defaultConfig(kind),
      position: { x: 80 + graph.nodes.length * 180, y: 120 + (graph.nodes.length % 3) * 80 },
    };
    setGraph((current) => ({ ...current, nodes: [...current.nodes, node] }));
    setSelectedNodeId(node.id);
  }

  return (
    <div className="grid gap-4 xl:grid-cols-[220px_minmax(0,1fr)_320px]">
      <aside className="rounded-md border border-border bg-bg p-3 shadow-soft">
        <h2 className="text-sm font-semibold">Node palette</h2>
        <div className="mt-3 grid gap-2">
          {NODE_KINDS.map((kind) => (
            <Button key={kind} variant="outline" onClick={() => addNode(kind)}>
              {kind}
            </Button>
          ))}
        </div>
        <Button className="mt-4 w-full" onClick={() => void save()}>
          Save graph
        </Button>
        {!validation.ok ? (
          <ul className="mt-4 grid gap-1 text-xs text-oxblood">
            {validation.errors.map((error) => (
              <li key={error}>{error}</li>
            ))}
          </ul>
        ) : null}
      </aside>

      <section className="relative min-h-[620px] overflow-auto rounded-md border border-border bg-accent-soft/30">
        <svg className="absolute inset-0 size-full" aria-hidden>
          {graph.edges.map((edge) => {
            const from = graph.nodes.find((node) => node.id === edge.fromNodeId);
            const to = graph.nodes.find((node) => node.id === edge.toNodeId);
            if (!from || !to) return null;
            return (
              <line
                key={edge.id ?? `${edge.fromNodeId}-${edge.toNodeId}`}
                x1={from.position.x + 140}
                y1={from.position.y + 32}
                x2={to.position.x}
                y2={to.position.y + 32}
                stroke="currentColor"
                className="text-accent"
                strokeWidth={2}
              />
            );
          })}
        </svg>
        {graph.nodes.map((node) => (
          <button
            key={node.id}
            type="button"
            className="absolute w-36 rounded-md border border-border bg-bg p-3 text-left text-sm shadow-soft hover:border-accent"
            style={{ left: node.position.x, top: node.position.y }}
            onClick={() => setSelectedNodeId(node.id)}
          >
            <span className="block text-xs uppercase text-muted">{node.kind}</span>
            <span className="mt-1 block truncate font-medium">{node.label ?? node.kind}</span>
          </button>
        ))}
      </section>

      <aside className="grid content-start gap-4">
        {selected ? (
          <NodeInspector
            node={selected}
            nodes={graph.nodes}
            onChange={(node) =>
              setGraph((current) => ({
                ...current,
                nodes: current.nodes.map((item) => (item.id === node.id ? node : item)),
              }))
            }
            onConnect={(toNodeId) =>
              setGraph((current) => ({
                ...current,
                edges: [
                  ...current.edges,
                  { id: crypto.randomUUID(), fromNodeId: selected.id, toNodeId, branchLabel: "default" },
                ],
              }))
            }
            onDelete={() => {
              setGraph((current) => ({
                nodes: current.nodes.filter((node) => node.id !== selected.id),
                edges: current.edges.filter((edge) => edge.fromNodeId !== selected.id && edge.toNodeId !== selected.id),
              }));
              setSelectedNodeId(null);
            }}
          />
        ) : null}
        <section className="rounded-md border border-border bg-bg p-3 shadow-soft">
          <h2 className="text-sm font-semibold">Test preview</h2>
          <ol className="mt-3 grid gap-2 text-sm">
            {preview.map((step) => (
              <li key={step.nodeId} className="rounded-md bg-accent-soft p-2">
                {step.label}
                {step.skippedWait ? <span className="ml-2 text-xs text-muted">wait skipped</span> : null}
              </li>
            ))}
          </ol>
        </section>
      </aside>
    </div>
  );
}

function NodeInspector({
  node,
  nodes,
  onChange,
  onConnect,
  onDelete,
}: {
  node: SequenceGraph["nodes"][number];
  nodes: SequenceGraph["nodes"];
  onChange: (node: SequenceGraph["nodes"][number]) => void;
  onConnect: (toNodeId: string) => void;
  onDelete: () => void;
}) {
  const [target, setTarget] = React.useState("");
  return (
    <section className="rounded-md border border-border bg-bg p-3 shadow-soft">
      <h2 className="text-sm font-semibold">Inspector</h2>
      <div className="mt-3 grid gap-3">
        <Input value={node.label ?? ""} onChange={(event) => onChange({ ...node, label: event.currentTarget.value })} />
        <Select value={node.kind} onChange={(event) => onChange({ ...node, kind: event.currentTarget.value as SequenceNodeKind })}>
          {NODE_KINDS.map((kind) => (
            <option key={kind} value={kind}>
              {kind}
            </option>
          ))}
        </Select>
        <Textarea
          value={JSON.stringify(node.config, null, 2)}
          onChange={(event) => {
            try {
              onChange({ ...node, config: JSON.parse(event.currentTarget.value) as Record<string, unknown> });
            } catch {
              // Keep editing invalid JSON locally until it becomes valid.
            }
          }}
        />
        <div className="grid grid-cols-2 gap-2">
          <Input
            type="number"
            value={node.position.x}
            onChange={(event) => onChange({ ...node, position: { ...node.position, x: Number(event.currentTarget.value) } })}
          />
          <Input
            type="number"
            value={node.position.y}
            onChange={(event) => onChange({ ...node, position: { ...node.position, y: Number(event.currentTarget.value) } })}
          />
        </div>
        <div className="flex gap-2">
          <Select value={target} onChange={(event) => setTarget(event.currentTarget.value)}>
            <option value="">Connect to...</option>
            {nodes
              .filter((item) => item.id !== node.id)
              .map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label ?? item.kind}
                </option>
              ))}
          </Select>
          <Button variant="outline" onClick={() => target && onConnect(target)}>
            Link
          </Button>
        </div>
        <Button variant="destructive" onClick={onDelete}>
          Delete node
        </Button>
      </div>
    </section>
  );
}

function defaultConfig(kind: SequenceNodeKind): Record<string, unknown> {
  if (kind === "trigger") return { trigger: "lead.created" };
  if (kind === "wait") return { delay: "2h" };
  if (kind === "condition") return { field: "score", operator: ">=", value: 60 };
  if (kind === "action") return { action: "send_email", templateSlug: "lead-autoresponder" };
  return { split: "50/50" };
}
