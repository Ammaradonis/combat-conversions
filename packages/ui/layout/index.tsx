"use client";

import * as React from "react";
import type { LucideIcon } from "lucide-react";

import { Badge, Card, CardContent, Progress } from "../primitives";
import { cn } from "../lib/cn";

export function Container({
  className,
  size = "default",
  ...props
}: React.HTMLAttributes<HTMLDivElement> & { size?: "narrow" | "default" | "wide" | "full" }) {
  return (
    <div
      className={cn(
        "mx-auto w-full px-4 sm:px-6 lg:px-8",
        size === "narrow" && "max-w-4xl",
        size === "default" && "max-w-7xl",
        size === "wide" && "max-w-[90rem]",
        size === "full" && "max-w-none",
        className,
      )}
      {...props}
    />
  );
}

export function Section({
  className,
  bleed = false,
  ...props
}: React.HTMLAttributes<HTMLElement> & { bleed?: boolean }) {
  return (
    <section
      className={cn("py-[clamp(80px,12vw,160px)]", bleed && "overflow-hidden", className)}
      {...props}
    />
  );
}

export function HeroFrame({ className, children, ...props }: React.HTMLAttributes<HTMLElement>) {
  return (
    <section
      className={cn(
        "relative isolate min-h-[calc(100dvh-1px)] overflow-hidden border-b border-border bg-bg",
        "before:absolute before:inset-0 before:-z-10 before:bg-[linear-gradient(120deg,rgba(26,87,255,0.12),transparent_34%),linear-gradient(0deg,rgba(14,14,16,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(14,14,16,0.04)_1px,transparent_1px)] before:bg-[length:auto,48px_48px,48px_48px]",
        "after:absolute after:inset-x-0 after:bottom-0 after:-z-10 after:h-40 after:bg-gradient-to-t after:from-bg after:to-transparent",
        className,
      )}
      {...props}
    >
      {children}
    </section>
  );
}

function useAnimatedNumber(value: number, active: boolean) {
  const [display, setDisplay] = React.useState(0);
  React.useEffect(() => {
    if (!active) return;
    let frame = 0;
    const totalFrames = 42;
    function tick() {
      frame += 1;
      const progress = 1 - Math.pow(1 - frame / totalFrames, 3);
      setDisplay(Math.round(value * progress));
      if (frame < totalFrames) window.requestAnimationFrame(tick);
    }
    window.requestAnimationFrame(tick);
  }, [active, value]);
  return display;
}

export function Stat({
  value,
  suffix = "",
  label,
  className,
}: {
  value: number;
  suffix?: string;
  label: string;
  className?: string;
}) {
  const ref = React.useRef<HTMLDivElement | null>(null);
  const [active, setActive] = React.useState(false);
  React.useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) setActive(true);
    }, { threshold: 0.35 });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  const display = useAnimatedNumber(value, active);
  return (
    <div ref={ref} className={cn("min-w-0", className)}>
      <div className="font-display text-4xl font-semibold tracking-normal text-fg sm:text-5xl">
        {display}
        {suffix}
      </div>
      <div className="mt-2 text-sm text-muted">{label}</div>
    </div>
  );
}

export function NicheBadge({ className, ...props }: React.ComponentProps<typeof Badge>) {
  return <Badge variant="outline" className={cn("border-accent/30 bg-accent-soft/60 text-accent", className)} {...props} />;
}

export function TechChip({
  icon: Icon,
  label,
  className,
}: {
  icon?: LucideIcon;
  label: string;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex h-9 items-center gap-2 rounded-full border border-border bg-bg px-3 text-sm text-fg shadow-soft",
        className,
      )}
    >
      {Icon ? <Icon aria-hidden className="size-4 text-accent" /> : null}
      {label}
    </span>
  );
}

export function MetricCard({
  label,
  perf,
  a11y,
  bestPractices,
  seo,
  className,
}: {
  label: string;
  perf: number;
  a11y: number;
  bestPractices: number;
  seo: number;
  className?: string;
}) {
  const metrics = [
    ["Perf", perf],
    ["A11y", a11y],
    ["BP", bestPractices],
    ["SEO", seo],
  ] as const;
  return (
    <Card className={cn("overflow-hidden", className)} data-visual-target="metric-card">
      <CardContent className="p-5">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div className="min-w-0 font-medium">{label}</div>
          <Badge variant="secondary">Lighthouse</Badge>
        </div>
        <div className="grid grid-cols-2 gap-4">
          {metrics.map(([name, value]) => (
            <div key={name} className="min-w-0">
              <div className="mb-2 flex items-baseline justify-between gap-2">
                <span className="text-xs text-muted">{name}</span>
                <span className="font-mono text-sm font-semibold">{value}</span>
              </div>
              <Progress value={value} />
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
