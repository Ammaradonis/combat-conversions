// Dojo Pulse — branded 0-100 website health score (PLAN.md §7.14, CIE-14).
// Used on case studies and audit results. Components: performance + Core Web
// Vitals, mobile booking-flow speed, parent-comm form accessibility, trial
// funnel friction, content discoverability, CTA contrast, trust signals.

import { Card } from "@cc/ui";

import { cn } from "@/lib/cn";

export type DojoPulseComponent = {
  key: string;
  label: string;
  score: number;
};

export const DEFAULT_DOJO_PULSE_COMPONENTS: DojoPulseComponent[] = [
  { key: "performance", label: "Performance & Core Web Vitals", score: 0 },
  { key: "mobile_booking", label: "Mobile booking-flow speed", score: 0 },
  { key: "parent_comm", label: "Parent-comm accessibility", score: 0 },
  { key: "trial_friction", label: "Trial signup funnel friction", score: 0 },
  { key: "discoverability", label: "Class & belt discoverability", score: 0 },
  { key: "cta_contrast", label: "CTA contrast & visibility", score: 0 },
  { key: "trust_signals", label: "Trust-signal completeness", score: 0 },
];

function scoreColor(score: number): { bar: string; ring: string; label: string } {
  if (score >= 80) return { bar: "bg-emerald-500", ring: "stroke-emerald-500", label: "text-emerald-600" };
  if (score >= 60) return { bar: "bg-amber-500", ring: "stroke-amber-500", label: "text-amber-600" };
  return { bar: "bg-oxblood", ring: "stroke-oxblood", label: "text-oxblood" };
}

export function DojoPulse({
  score,
  components,
  before,
  className,
}: {
  score: number;
  components?: DojoPulseComponent[];
  before?: number;
  className?: string;
}) {
  const clamped = Math.max(0, Math.min(100, score));
  const colors = scoreColor(clamped);
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (clamped / 100) * circumference;
  return (
    <Card className={cn("overflow-hidden", className)} data-visual-target="dojo-pulse">
      <div className="grid gap-6 p-6 md:grid-cols-[160px_1fr]">
        <div className="relative flex items-center justify-center">
          <svg viewBox="0 0 140 140" className="size-36">
            <circle cx="70" cy="70" r={radius} fill="none" className="stroke-border" strokeWidth="10" />
            <circle
              cx="70"
              cy="70"
              r={radius}
              fill="none"
              className={cn("transition-[stroke-dashoffset] duration-700", colors.ring)}
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              transform="rotate(-90 70 70)"
            />
          </svg>
          <div className="absolute flex flex-col items-center">
            <span className={cn("font-display text-4xl font-semibold", colors.label)}>{clamped}</span>
            <span className="text-xs uppercase tracking-wide text-muted">Dojo Pulse</span>
          </div>
        </div>
        <div className="grid gap-3">
          <header className="flex items-baseline justify-between gap-3">
            <h3 className="font-display text-xl font-semibold">Website health score</h3>
            {typeof before === "number" ? (
              <span className="text-sm text-muted">
                <span className="font-mono">{before}</span>
                <span className="mx-1">→</span>
                <span className={cn("font-mono font-semibold", colors.label)}>{clamped}</span>
              </span>
            ) : null}
          </header>
          <p className="text-sm text-muted">
            Composite score across performance, accessibility, trust signals, and conversion friction. Updated per audit
            and per published version.
          </p>
          {components && components.length > 0 ? (
            <ul className="mt-2 grid gap-2">
              {components.map((component) => {
                const c = scoreColor(component.score);
                return (
                  <li key={component.key} className="grid grid-cols-[1fr_auto] items-center gap-3">
                    <div className="min-w-0">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="truncate text-sm">{component.label}</span>
                        <span className={cn("font-mono text-xs font-semibold", c.label)}>{component.score}</span>
                      </div>
                      <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-accent-soft">
                        <div className={cn("h-full rounded-full transition-all", c.bar)} style={{ width: `${component.score}%` }} />
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : null}
        </div>
      </div>
    </Card>
  );
}
