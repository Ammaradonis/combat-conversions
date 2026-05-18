// Proof Delta Cards for case studies (PLAN.md §7.2 step 5).
// Each card labels its source and confidence.

import { Badge, Card } from "@cc/ui";

import { cn } from "@/lib/cn";

export type ProofMetric = {
  label: string;
  before: string;
  after: string;
  delta: string;
  source: "observed" | "synthetic" | "modeled";
  confidence: number;
};

function sourceVariant(source: ProofMetric["source"]) {
  switch (source) {
    case "observed":
      return "default" as const;
    case "synthetic":
      return "secondary" as const;
    case "modeled":
      return "outline" as const;
  }
}

export function ProofDeltaCards({
  metrics,
  className,
}: {
  metrics: ProofMetric[];
  className?: string;
}) {
  if (metrics.length === 0) return null;
  return (
    <div className={cn("grid gap-3 md:grid-cols-2 lg:grid-cols-3", className)}>
      {metrics.map((metric) => (
        <Card key={metric.label} className="overflow-hidden" data-visual-target="proof-delta-card">
          <div className="grid gap-3 p-5">
            <header className="flex items-baseline justify-between gap-3">
              <span className="text-sm font-medium text-muted">{metric.label}</span>
              <Badge variant={sourceVariant(metric.source)} className="capitalize">
                {metric.source}
              </Badge>
            </header>
            <div className="flex items-baseline gap-2">
              <span className="font-mono text-sm text-muted line-through">{metric.before}</span>
              <span className="text-muted">→</span>
              <span className="font-display text-2xl font-semibold text-fg">{metric.after}</span>
            </div>
            <div className="flex items-center justify-between gap-3 border-t border-border pt-3">
              <span className="text-sm font-semibold text-accent">{metric.delta}</span>
              <span className="text-xs text-muted">{metric.confidence}% conf.</span>
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}
