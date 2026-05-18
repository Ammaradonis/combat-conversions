import { connection } from "next/server";

import { getReportsDashboard } from "@/lib/crm/admin-queries";

import type { ReactNode } from "react";

export default async function ReportsPage() {
  await connection();
  const reports = await getReportsDashboard();
  const maxSource = Math.max(1, ...reports.leadsBySource.map((item) => item.value));
  const maxDay = Math.max(1, ...reports.leadsByDay.map((item) => item.value));

  return (
    <main className="min-h-screen bg-bg p-6 text-fg">
      <h1 className="text-2xl font-semibold">Combat CRM Reports</h1>
      <section className="mt-6 grid gap-4 md:grid-cols-4">
        <Metric label="Leads" value={reports.totals.leads} />
        <Metric label="Open deals" value={reports.totals.openDeals} />
        <Metric label="Won deals" value={reports.totals.wonDeals} />
        <Metric label="Call conversion" value={`${Math.round(reports.totals.conversionRate * 100)}%`} />
      </section>
      <section className="mt-6 grid gap-6 xl:grid-cols-2">
        <Panel title="Leads per day">
          <div className="flex h-64 items-end gap-1">
            {reports.leadsByDay
              .slice()
              .reverse()
              .slice(-30)
              .map((item) => (
                <div key={item.label} className="flex flex-1 flex-col items-center gap-1">
                  <div
                    className="w-full rounded-t bg-accent"
                    style={{ height: `${Math.max(6, (item.value / maxDay) * 220)}px` }}
                    title={`${item.label}: ${item.value}`}
                  />
                </div>
              ))}
          </div>
        </Panel>
        <Panel title="Leads by source">
          <div className="grid gap-3">
            {reports.leadsBySource.map((item) => (
              <Bar key={item.label} label={item.label} value={item.value} max={maxSource} />
            ))}
          </div>
        </Panel>
        <Panel title="Leads by niche">
          <div className="grid grid-cols-2 gap-3">
            {reports.leadsByNiche.map((item) => (
              <div key={item.label} className="rounded-md border border-border p-3">
                <div className="text-sm font-medium">{item.label}</div>
                <div className="mt-1 font-mono text-xl">{item.value}</div>
              </div>
            ))}
          </div>
        </Panel>
        <Panel title="Funnel">
          <div className="grid gap-3">
            {reports.funnel.map((item, index) => (
              <Bar key={item.label} label={`${index + 1}. ${item.label}`} value={item.value} max={Math.max(1, reports.funnel[0]?.value ?? 1)} />
            ))}
          </div>
        </Panel>
      </section>
    </main>
  );
}

function Metric({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-md border border-border bg-bg p-4 shadow-soft">
      <div className="text-sm text-muted">{label}</div>
      <div className="mt-2 font-mono text-2xl">{value}</div>
    </div>
  );
}

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-md border border-border bg-bg p-5 shadow-soft">
      <h2 className="mb-4 text-lg font-semibold">{title}</h2>
      {children}
    </section>
  );
}

function Bar({ label, value, max }: { label: string; value: number; max: number }) {
  return (
    <div>
      <div className="mb-1 flex justify-between gap-3 text-sm">
        <span>{label}</span>
        <span className="font-mono">{value}</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-accent-soft">
        <div className="h-full rounded-full bg-accent" style={{ width: `${(value / max) * 100}%` }} />
      </div>
    </div>
  );
}
