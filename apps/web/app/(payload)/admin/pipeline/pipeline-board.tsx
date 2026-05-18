"use client";

import * as React from "react";

import { toast } from "@cc/ui";

type Board = {
  columns: Array<{
    stage: { id: string; name: string; probability: number };
    deals: Array<{
      deal: { id: string; title: string; amountCents: number; currency: string };
      lead: { id: string; name: string | null; email: string; score: number; niche: string | null; lastTouchedAt: Date } | null;
    }>;
  }>;
};

export function PipelineBoard({ board }: { board: Board }) {
  const [columns, setColumns] = React.useState(board.columns);

  async function moveDeal(dealId: string, stageId: string) {
    const previous = columns;
    setColumns((current) => moveLocal(current, dealId, stageId));
    const response = await fetch(`/api/crm/deals/${dealId}/stage`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stageId }),
    });
    if (!response.ok) {
      setColumns(previous);
      toast({ title: "Could not move deal", intent: "destructive" });
      return;
    }
    toast({ title: "Deal stage updated", intent: "success" });
  }

  return (
    <div className="grid min-h-[620px] gap-4 overflow-x-auto lg:grid-cols-4">
      {columns.map((column) => (
        <section
          key={column.stage.id}
          className="min-w-72 rounded-md border border-border bg-bg p-3"
          onDragOver={(event) => event.preventDefault()}
          onDrop={(event) => {
            event.preventDefault();
            const dealId = event.dataTransfer.getData("text/plain");
            if (dealId) void moveDeal(dealId, column.stage.id);
          }}
        >
          <div className="mb-3 flex items-center justify-between gap-3">
            <h2 className="font-semibold">{column.stage.name}</h2>
            <span className="rounded-full bg-accent-soft px-2 py-1 text-xs text-accent">
              {column.stage.probability}%
            </span>
          </div>
          <div className="grid gap-2">
            {column.deals.map(({ deal, lead }) => (
              <article
                key={deal.id}
                draggable
                onDragStart={(event) => event.dataTransfer.setData("text/plain", deal.id)}
                className="cursor-grab rounded-md border border-border bg-bg p-3 shadow-soft active:cursor-grabbing"
              >
                <div className="flex items-center gap-3">
                  <span className="grid size-9 place-items-center rounded-full bg-accent-soft text-sm font-semibold text-accent">
                    {initials(lead?.name ?? lead?.email ?? deal.title)}
                  </span>
                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-semibold">{deal.title}</h3>
                    <p className="truncate text-xs text-muted">{lead?.email ?? "No lead attached"}</p>
                  </div>
                </div>
                <dl className="mt-3 grid grid-cols-3 gap-2 text-xs">
                  <div>
                    <dt className="text-muted">Score</dt>
                    <dd className="font-mono">{lead?.score ?? 0}</dd>
                  </div>
                  <div>
                    <dt className="text-muted">Niche</dt>
                    <dd>{lead?.niche ?? "unknown"}</dd>
                  </div>
                  <div>
                    <dt className="text-muted">Amount</dt>
                    <dd>{formatMoney(deal.amountCents, deal.currency)}</dd>
                  </div>
                </dl>
              </article>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

function moveLocal(columns: Board["columns"], dealId: string, stageId: string) {
  let moved: Board["columns"][number]["deals"][number] | null = null;
  const removed = columns.map((column) => ({
    ...column,
    deals: column.deals.filter((deal) => {
      if (deal.deal.id !== dealId) return true;
      moved = deal;
      return false;
    }),
  }));
  if (!moved) return columns;
  return removed.map((column) =>
    column.stage.id === stageId ? { ...column, deals: [moved as NonNullable<typeof moved>, ...column.deals] } : column,
  );
}

function initials(value: string) {
  return value
    .split(/\s|@/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

function formatMoney(cents: number, currency: string) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(cents / 100);
}
