"use client";

import * as React from "react";

import {
  Activity,
  AlertTriangle,
  ArrowRight,
  ArrowRightLeft,
  CheckCircle2,
  Eye,
  Gauge,
  LineChart,
  Lock,
  MousePointerClick,
  Pause,
  Play,
  ShieldCheck,
  Sparkles,
  Target,
  Trophy,
  Zap,
  type LucideIcon,
} from "lucide-react";

import { cn } from "../lib/cn";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  Progress,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "../primitives";

type DeltaIntent = "lift" | "risk" | "neutral";

export type ProofDeltaCardProps = {
  eyebrow?: string;
  title?: string;
  beforeLabel?: string;
  afterLabel?: string;
  beforeValue?: string;
  afterValue?: string;
  delta?: string;
  deltaIntent?: DeltaIntent;
  confidence?: number;
  evidence?: string[];
  className?: string;
};

const deltaTone: Record<DeltaIntent, string> = {
  lift: "bg-accent text-bg",
  risk: "bg-oxblood text-bg",
  neutral: "bg-accent-soft text-accent",
};

export function ProofDeltaCard({
  eyebrow = "Proof delta",
  title = "Trial-booking path tightened",
  beforeLabel = "Before",
  afterLabel = "After",
  beforeValue = "2.1%",
  afterValue = "6.8%",
  delta = "+224%",
  deltaIntent = "lift",
  confidence = 91,
  evidence = ["CTA visible in first viewport", "Fewer form fields", "Trust proof above schedule"],
  className,
}: ProofDeltaCardProps) {
  const clampedConfidence = Math.max(0, Math.min(100, confidence));

  return (
    <Card data-visual-target="proof-delta-card" className={cn("overflow-hidden", className)}>
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between gap-3">
          <Badge variant="outline">{eyebrow}</Badge>
          <Tooltip>
            <TooltipTrigger>
              <span className="inline-flex items-center gap-1 rounded-full border border-border px-2.5 py-1 text-xs font-medium text-muted">
                <ShieldCheck className="size-3.5 text-accent" />
                {clampedConfidence}% confidence
              </span>
            </TooltipTrigger>
            <TooltipContent>Confidence combines sample size, source quality, and recency.</TooltipContent>
          </Tooltip>
        </div>
        <CardTitle className="text-balance text-2xl">{title}</CardTitle>
      </CardHeader>
      <CardContent className="grid gap-5">
        <div className="grid grid-cols-[1fr_auto_1fr] items-stretch gap-3">
          <DeltaMetric label={beforeLabel} value={beforeValue} muted />
          <div className="flex items-center justify-center">
            <span className={cn("rounded-full px-3 py-1 text-sm font-semibold", deltaTone[deltaIntent])}>
              {delta}
            </span>
          </div>
          <DeltaMetric label={afterLabel} value={afterValue} />
        </div>
        <Progress value={clampedConfidence} aria-label="Proof confidence" />
        <ul className="grid gap-2 text-sm text-muted">
          {evidence.map((item) => (
            <li key={item} className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-accent" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}

function DeltaMetric({ label, value, muted }: { label: string; value: string; muted?: boolean }) {
  return (
    <div className={cn("rounded-md border border-border p-4", muted ? "bg-bg text-muted" : "bg-accent-soft/70 text-fg")}>
      <div className="text-xs font-medium uppercase tracking-normal">{label}</div>
      <div className="mt-2 font-display text-3xl font-semibold tracking-normal">{value}</div>
    </div>
  );
}

export type ComparatorOverlayMode = "design" | "conversion" | "saliency" | "annotations" | "guided";

const overlayModes: Array<{ value: ComparatorOverlayMode; label: string; icon: LucideIcon }> = [
  { value: "design", label: "Design", icon: Eye },
  { value: "conversion", label: "Conversion", icon: Target },
  { value: "saliency", label: "Saliency", icon: Activity },
  { value: "annotations", label: "Notes", icon: MousePointerClick },
  { value: "guided", label: "Guided", icon: Play },
];

export type ComparatorOverlayToggleProps = {
  value?: ComparatorOverlayMode;
  defaultValue?: ComparatorOverlayMode;
  onValueChange?: (value: ComparatorOverlayMode) => void;
  disabledModes?: ComparatorOverlayMode[];
  compact?: boolean;
  className?: string;
  "aria-label"?: string;
};

export function ComparatorOverlayToggle({
  value,
  defaultValue = "conversion",
  onValueChange,
  disabledModes = [],
  compact = false,
  className,
  "aria-label": ariaLabel = "Comparator overlay mode",
}: ComparatorOverlayToggleProps) {
  const [internalValue, setInternalValue] = React.useState(defaultValue);
  const currentValue = value ?? internalValue;

  function selectMode(nextValue: ComparatorOverlayMode) {
    if (disabledModes.includes(nextValue)) return;
    setInternalValue(nextValue);
    onValueChange?.(nextValue);
  }

  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      data-visual-target="comparator-overlay-toggle"
      className={cn("inline-flex max-w-full gap-1 rounded-md border border-border bg-bg p-1 shadow-soft", className)}
    >
      {overlayModes.map(({ value: mode, label, icon: Icon }) => {
        const selected = mode === currentValue;
        const disabled = disabledModes.includes(mode);
        return (
          <button
            key={mode}
            type="button"
            role="radio"
            aria-checked={selected}
            disabled={disabled}
            onClick={() => selectMode(mode)}
            className={cn(
              "inline-flex h-9 min-w-9 items-center justify-center gap-2 rounded-md px-3 text-sm font-medium transition",
              "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
              selected ? "bg-accent text-bg" : "text-muted hover:bg-accent-soft hover:text-fg",
              disabled && "cursor-not-allowed opacity-40",
              compact && "px-2",
            )}
          >
            <Icon className="size-4" />
            <span className={compact ? "sr-only" : "hidden sm:inline"}>{label}</span>
          </button>
        );
      })}
    </div>
  );
}

export type HeatmapSpot = {
  x: number;
  y: number;
  radius: number;
  strength?: number;
};

export type HeatmapCanvasProps = {
  enabled?: boolean;
  spots?: HeatmapSpot[];
  intensity?: number;
  label?: string;
  className?: string;
};

const defaultHeatmapSpots: HeatmapSpot[] = [
  { x: 0.24, y: 0.2, radius: 0.22, strength: 0.9 },
  { x: 0.74, y: 0.34, radius: 0.18, strength: 0.7 },
  { x: 0.5, y: 0.68, radius: 0.25, strength: 0.55 },
];

export function HeatmapCanvas({
  enabled = true,
  spots = defaultHeatmapSpots,
  intensity = 0.85,
  label = "Saliency heatmap overlay",
  className,
}: HeatmapCanvasProps) {
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const draw = () => {
      const rect = canvas.getBoundingClientRect();
      const scale = window.devicePixelRatio || 1;
      canvas.width = Math.max(1, Math.round(rect.width * scale));
      canvas.height = Math.max(1, Math.round(rect.height * scale));

      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.globalCompositeOperation = "screen";

      for (const spot of spots) {
        const x = spot.x * canvas.width;
        const y = spot.y * canvas.height;
        const radius = spot.radius * Math.max(canvas.width, canvas.height);
        const strength = (spot.strength ?? 0.7) * intensity;
        const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
        gradient.addColorStop(0, `rgba(122, 31, 43, ${0.76 * strength})`);
        gradient.addColorStop(0.42, `rgba(26, 87, 255, ${0.42 * strength})`);
        gradient.addColorStop(1, "rgba(26, 87, 255, 0)");
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    draw();
    const observer = new ResizeObserver(draw);
    observer.observe(canvas);
    return () => observer.disconnect();
  }, [intensity, spots]);

  return (
    <div
      data-visual-target="heatmap-canvas"
      data-overlay-enabled={enabled ? "true" : "false"}
      className={cn("pointer-events-none absolute inset-0 overflow-hidden rounded-md", className)}
    >
      <canvas
        ref={canvasRef}
        role={enabled ? "img" : undefined}
        aria-label={enabled ? label : undefined}
        aria-hidden={enabled ? undefined : true}
        className={cn(
          "pointer-events-none h-full w-full transition-opacity duration-300 ease-[var(--ease-primary)]",
          enabled ? "opacity-100 mix-blend-multiply" : "opacity-0",
        )}
      />
    </div>
  );
}

export type GuidedMoment = {
  title: string;
  detail: string;
  metric?: string;
  icon?: LucideIcon;
};

export type GuidedMomentRailProps = {
  moments?: GuidedMoment[];
  defaultIndex?: number;
  className?: string;
};

const defaultMoments: GuidedMoment[] = [
  { title: "First viewport", detail: "Offer, proof, and CTA are visible without scrolling.", metric: "0s", icon: Eye },
  { title: "Booking intent", detail: "Schedule interaction sits beside the promise instead of below long copy.", metric: "+38%", icon: Target },
  { title: "Trust proof", detail: "Screenshots and numbers answer the objection before the form.", metric: "3 signals", icon: Trophy },
];

export function GuidedMomentRail({ moments = defaultMoments, defaultIndex = 0, className }: GuidedMomentRailProps) {
  const [activeIndex, setActiveIndex] = React.useState(defaultIndex);
  const [playing, setPlaying] = React.useState(false);

  React.useEffect(() => {
    if (!playing || moments.length < 2) return;
    const interval = window.setInterval(() => {
      setActiveIndex((index) => (index + 1) % moments.length);
    }, 2400);
    return () => window.clearInterval(interval);
  }, [moments.length, playing]);

  return (
    <Card data-visual-target="guided-moment-rail" className={cn("overflow-hidden", className)}>
      <CardHeader className="flex flex-row items-start justify-between gap-4 space-y-0">
        <div>
          <CardTitle>Guided moments</CardTitle>
          <CardDescription>Step through the conversion story without trapping the page.</CardDescription>
        </div>
        <Button size="icon" variant="outline" aria-label={playing ? "Pause guided moments" : "Play guided moments"} onClick={() => setPlaying((value) => !value)}>
          {playing ? <Pause className="size-4" /> : <Play className="size-4" />}
        </Button>
      </CardHeader>
      <CardContent className="grid gap-3">
        {moments.map((moment, index) => {
          const Icon = moment.icon ?? Sparkles;
          const active = index === activeIndex;
          return (
            <button
              key={moment.title}
              type="button"
              aria-current={active ? "step" : undefined}
              onClick={() => setActiveIndex(index)}
              className={cn(
                "grid grid-cols-[auto_1fr_auto] items-start gap-3 rounded-md border p-3 text-left transition",
                active ? "border-accent bg-accent-soft/65 text-fg" : "border-border bg-bg text-muted hover:bg-accent-soft/35 hover:text-fg",
              )}
            >
              <span className={cn("mt-0.5 rounded-md p-2", active ? "bg-accent text-bg" : "bg-accent-soft text-accent")}>
                <Icon className="size-4" />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-semibold">{moment.title}</span>
                <span className="mt-1 block text-sm leading-5">{moment.detail}</span>
              </span>
              {moment.metric ? <span className="rounded-full bg-bg px-2 py-1 text-xs font-semibold text-fg">{moment.metric}</span> : null}
            </button>
          );
        })}
      </CardContent>
    </Card>
  );
}

export type DojoPulseGaugeProps = {
  value?: number;
  label?: string;
  breakdown?: Array<{ label: string; value: number }>;
  className?: string;
};

export function DojoPulseGauge({
  value = 84,
  label = "Dojo pulse",
  breakdown = [
    { label: "Speed", value: 95 },
    { label: "Proof", value: 78 },
    { label: "Booking", value: 82 },
  ],
  className,
}: DojoPulseGaugeProps) {
  const clamped = Math.max(0, Math.min(100, value));
  const circumference = 2 * Math.PI * 42;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <Card data-visual-target="dojo-pulse-gauge" className={cn("overflow-hidden", className)}>
      <CardContent className="grid gap-5 p-5">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-muted">{label}</p>
            <div className="mt-1 font-display text-4xl font-semibold">{clamped}</div>
          </div>
          <div role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={clamped} className="relative size-32">
            <svg viewBox="0 0 100 100" className="size-full -rotate-90" aria-hidden="true">
              <circle cx="50" cy="50" r="42" fill="none" stroke="currentColor" strokeWidth="9" className="text-border" />
              <circle
                cx="50"
                cy="50"
                r="42"
                fill="none"
                stroke="currentColor"
                strokeDasharray={circumference}
                strokeDashoffset={offset}
                strokeLinecap="round"
                strokeWidth="9"
                className="text-accent transition-[stroke-dashoffset] duration-700 ease-[var(--ease-primary)]"
              />
            </svg>
            <Gauge className="absolute left-1/2 top-1/2 size-8 -translate-x-1/2 -translate-y-1/2 text-accent" aria-hidden="true" />
          </div>
        </div>
        <div className="grid gap-3">
          {breakdown.map((item) => (
            <div key={item.label} className="grid gap-1">
              <div className="flex items-center justify-between gap-3 text-sm">
                <span>{item.label}</span>
                <span className="font-semibold">{item.value}</span>
              </div>
              <Progress value={item.value} aria-label={`${item.label} score`} />
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

export type LeadBelt = "white" | "blue" | "purple" | "brown" | "black";

export type LeadBeltBadgeProps = {
  belt?: LeadBelt;
  label?: string;
  score?: number;
  pulse?: boolean;
  className?: string;
};

const beltStyles: Record<LeadBelt, string> = {
  white: "bg-bg text-fg border-border",
  blue: "bg-accent text-bg border-accent",
  purple: "bg-[#5b3aa4] text-white border-[#5b3aa4]",
  brown: "bg-[#6b4a2f] text-white border-[#6b4a2f]",
  black: "bg-fg text-bg border-fg",
};

export function LeadBeltBadge({ belt = "blue", label = "Ready lead", score = 82, pulse = true, className }: LeadBeltBadgeProps) {
  return (
    <span
      data-visual-target="lead-belt-badge"
      className={cn(
        "inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-semibold shadow-soft",
        beltStyles[belt],
        pulse && "motion-safe:animate-[pulse_2.2s_ease-in-out_infinite]",
        className,
      )}
    >
      <Trophy className="size-4" />
      <span>{label}</span>
      <span className="rounded-full bg-bg/20 px-2 py-0.5 text-xs">{score}</span>
    </span>
  );
}

export type RevenueLeakCalculatorProps = {
  initialTraffic?: number;
  initialConversionRate?: number;
  initialLeadValue?: number;
  initialCloseRate?: number;
  className?: string;
};

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

export function RevenueLeakCalculator({
  initialTraffic = 1800,
  initialConversionRate = 1.8,
  initialLeadValue = 165,
  initialCloseRate = 28,
  className,
}: RevenueLeakCalculatorProps) {
  const [traffic, setTraffic] = React.useState(initialTraffic);
  const [conversionRate, setConversionRate] = React.useState(initialConversionRate);
  const [leadValue, setLeadValue] = React.useState(initialLeadValue);
  const [closeRate, setCloseRate] = React.useState(initialCloseRate);

  const currentLeads = traffic * (conversionRate / 100);
  const targetLeads = traffic * ((conversionRate + 2.4) / 100);
  const leakedRevenue = Math.max(0, (targetLeads - currentLeads) * (closeRate / 100) * leadValue);

  return (
    <Card data-visual-target="revenue-leak-calculator" className={cn("overflow-hidden", className)}>
      <CardHeader>
        <CardTitle>Revenue leak calculator</CardTitle>
        <CardDescription>Estimate the monthly value of lifting booking conversion by 2.4 points.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-5">
        <div className="grid gap-3 sm:grid-cols-2">
          <NumberField label="Monthly visits" value={traffic} min={0} onChange={setTraffic} />
          <NumberField label="Current conversion %" value={conversionRate} min={0} step={0.1} onChange={setConversionRate} />
          <NumberField label="Lead value" value={leadValue} min={0} onChange={setLeadValue} />
          <NumberField label="Close rate %" value={closeRate} min={0} max={100} step={1} onChange={setCloseRate} />
        </div>
        <div className="rounded-md border border-accent bg-accent-soft p-4">
          <p className="text-sm font-medium text-accent">Estimated monthly leak</p>
          <p className="mt-1 font-display text-4xl font-semibold text-fg">{currencyFormatter.format(leakedRevenue)}</p>
        </div>
      </CardContent>
    </Card>
  );
}

function NumberField({
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
}: {
  label: string;
  value: number;
  min?: number;
  max?: number;
  step?: number;
  onChange: (value: number) => void;
}) {
  const id = React.useId();

  return (
    <label htmlFor={id} className="grid gap-1.5 text-sm font-medium">
      {label}
      <Input
        id={id}
        type="number"
        value={Number.isFinite(value) ? value : 0}
        min={min}
        max={max}
        step={step}
        onChange={(event) => onChange(event.currentTarget.valueAsNumber || 0)}
      />
    </label>
  );
}

export type PainPoint = {
  title: string;
  impact: string;
  recommendation: string;
  severity?: "low" | "medium" | "high";
};

export type PainPointWidgetProps = {
  points?: PainPoint[];
  className?: string;
};

const fallbackPainPoint: PainPoint = {
  title: "Buried trial offer",
  impact: "High-intent visitors must scroll past class history before they can act.",
  recommendation: "Move the trial CTA and proof delta into the first viewport.",
  severity: "high",
};

const defaultPainPoints: PainPoint[] = [
  {
    ...fallbackPainPoint,
  },
  {
    title: "Weak schedule context",
    impact: "Parents cannot see age bands and beginner fit before booking.",
    recommendation: "Pair time slots with audience, instructor, and next step.",
    severity: "medium",
  },
  {
    title: "No objection handling",
    impact: "Price, safety, and beginner anxiety remain unanswered.",
    recommendation: "Add proof snippets near the form instead of a separate testimonial page.",
    severity: "medium",
  },
];

const severityTone: Record<NonNullable<PainPoint["severity"]>, string> = {
  low: "bg-accent-soft text-accent",
  medium: "bg-fg text-bg",
  high: "bg-oxblood text-bg",
};

export function PainPointWidget({ points = defaultPainPoints, className }: PainPointWidgetProps) {
  const [activeIndex, setActiveIndex] = React.useState(0);
  const activePoint = points[activeIndex] ?? points[0] ?? fallbackPainPoint;

  return (
    <Card data-visual-target="pain-point-widget" className={cn("overflow-hidden", className)}>
      <CardHeader>
        <CardTitle>Pain point widget</CardTitle>
        <CardDescription>Keyboard-friendly audit notes with no modal trap.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
        <div role="tablist" aria-label="Pain points" className="grid gap-2">
          {points.map((point, index) => {
            const active = index === activeIndex;
            return (
              <button
                key={point.title}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveIndex(index)}
                className={cn(
                  "flex items-center justify-between gap-3 rounded-md border p-3 text-left text-sm transition",
                  active ? "border-accent bg-accent-soft text-fg" : "border-border bg-bg text-muted hover:bg-accent-soft/40 hover:text-fg",
                )}
              >
                <span>{point.title}</span>
                <span className={cn("rounded-full px-2 py-0.5 text-xs font-semibold", severityTone[point.severity ?? "low"])}>
                  {point.severity ?? "low"}
                </span>
              </button>
            );
          })}
        </div>
        <div role="tabpanel" className="rounded-md border border-border bg-bg p-4">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <AlertTriangle className="size-4 text-oxblood" />
            {activePoint.title}
          </div>
          <p className="mt-3 text-sm leading-6 text-muted">{activePoint.impact}</p>
          <div className="mt-4 rounded-md bg-accent-soft p-3 text-sm text-fg">
            <span className="font-semibold">Recommended next move: </span>
            {activePoint.recommendation}
          </div>
          <p className="mt-4 flex items-start gap-2 text-xs leading-5 text-muted">
            <Lock className="mt-0.5 size-3.5 shrink-0" />
            Audit notes avoid storing personal student data and can be exported without visitor identifiers.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

export type ProgressiveDisclosureSlotProps = {
  eyebrow?: string;
  title?: string;
  summary?: string;
  children?: React.ReactNode;
  defaultOpen?: boolean;
  className?: string;
};

export function ProgressiveDisclosureSlot({
  eyebrow = "Reserved insight",
  title = "Why this matters",
  summary = "Keep advanced proof close to the comparator without forcing every visitor to read it.",
  children,
  defaultOpen = false,
  className,
}: ProgressiveDisclosureSlotProps) {
  const [open, setOpen] = React.useState(defaultOpen);
  const id = React.useId();

  return (
    <Card data-visual-target="progressive-disclosure-slot" className={cn("overflow-hidden", className)}>
      <CardHeader className="flex flex-row items-start justify-between gap-4 space-y-0">
        <div>
          <Badge variant="outline">{eyebrow}</Badge>
          <CardTitle className="mt-3">{title}</CardTitle>
          <CardDescription>{summary}</CardDescription>
        </div>
        <Button variant="outline" size="sm" aria-expanded={open} aria-controls={id} onClick={() => setOpen((value) => !value)}>
          {open ? "Hide" : "Show"}
          <ArrowRight className={cn("ml-2 size-4 transition-transform", open && "rotate-90")} />
        </Button>
      </CardHeader>
      <div id={id} hidden={!open}>
        <CardContent className="border-t border-border pt-5">
          {children ?? (
            <div className="grid gap-3 text-sm text-muted sm:grid-cols-3">
              <Insight icon={LineChart} title="Lift" text="Show how many more booking starts the new flow creates." />
              <Insight icon={ArrowRightLeft} title="Contrast" text="Compare old and new screens without fake screenshots." />
              <Insight icon={Zap} title="Action" text="Give sales calls a measurable next step." />
            </div>
          )}
        </CardContent>
      </div>
    </Card>
  );
}

function Insight({ icon: Icon, title, text }: { icon: LucideIcon; title: string; text: string }) {
  return (
    <div className="rounded-md border border-border bg-bg p-3">
      <Icon className="size-4 text-accent" />
      <div className="mt-2 font-semibold text-fg">{title}</div>
      <p className="mt-1 leading-5">{text}</p>
    </div>
  );
}
