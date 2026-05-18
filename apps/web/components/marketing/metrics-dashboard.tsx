"use client";

// Animated MetricsBefore vs MetricsAfter dashboard for case-study templates.
// Counters animate when scrolled into view (Phase 7.2 step 5).

import * as React from "react";

import { Badge, Card } from "@cc/ui";

import { cn } from "@/lib/cn";

import type { DemoMetric } from "@/lib/content/demo-projects";

type Row = { label: string; before: number; after: number; suffix?: string; higherBetter: boolean };

function buildRows(before: DemoMetric, after: DemoMetric): Row[] {
  return [
    { label: "Lighthouse perf", before: before.perf, after: after.perf, higherBetter: true },
    { label: "Lighthouse a11y", before: before.a11y, after: after.a11y, higherBetter: true },
    { label: "Lighthouse SEO", before: before.seo, after: after.seo, higherBetter: true },
    { label: "Mobile LCP", before: before.lcp, after: after.lcp, suffix: "s", higherBetter: false },
    { label: "INP", before: before.inp, after: after.inp, suffix: "ms", higherBetter: false },
    { label: "Best practices", before: before.bp, after: after.bp, higherBetter: true },
  ];
}

function useAnimatedNumber(value: number, active: boolean): number {
  const [display, setDisplay] = React.useState(0);
  React.useEffect(() => {
    if (!active) return;
    let frame = 0;
    const totalFrames = 50;
    function tick() {
      frame += 1;
      const progress = 1 - Math.pow(1 - frame / totalFrames, 3);
      const next = value * progress;
      setDisplay(Number.isInteger(value) ? Math.round(next) : Math.round(next * 10) / 10);
      if (frame < totalFrames) window.requestAnimationFrame(tick);
    }
    window.requestAnimationFrame(tick);
  }, [active, value]);
  return display;
}

function MetricRow({ row, active }: { row: Row; active: boolean }) {
  const before = useAnimatedNumber(row.before, active);
  const after = useAnimatedNumber(row.after, active);
  const isImprovement = row.higherBetter ? row.after > row.before : row.after < row.before;
  return (
    <div className="grid grid-cols-[1fr_auto_auto] items-baseline gap-3 border-b border-border py-3 last:border-0">
      <span className="text-sm font-medium">{row.label}</span>
      <span className="font-mono text-sm text-muted line-through">{before}{row.suffix ?? ""}</span>
      <span className={cn("font-mono text-base font-semibold", isImprovement ? "text-emerald-600" : "text-oxblood")}>{after}{row.suffix ?? ""}</span>
    </div>
  );
}

export function MetricsDashboard({ before, after }: { before: DemoMetric; after: DemoMetric }) {
  const ref = React.useRef<HTMLDivElement | null>(null);
  const [active, setActive] = React.useState(false);
  const rows = buildRows(before, after);

  React.useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) setActive(true);
    }, { threshold: 0.3 });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <Card className="overflow-hidden" data-visual-target="metrics-dashboard">
      <div ref={ref} className="grid gap-3 p-6">
        <header className="flex items-baseline justify-between gap-3">
          <h3 className="font-display text-xl font-semibold">Before vs after</h3>
          <Badge variant="secondary">Lighthouse + Web Vitals</Badge>
        </header>
        <div className="grid gap-0">
          {rows.map((row) => (
            <MetricRow key={row.label} row={row} active={active} />
          ))}
        </div>
      </div>
    </Card>
  );
}
