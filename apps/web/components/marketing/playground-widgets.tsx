"use client";

import * as React from "react";

import { Badge, Button, Card, CardContent, Input } from "@cc/ui";
import { Check, ChevronRight } from "lucide-react";

import { cn } from "@/lib/cn";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;
const SCHEDULE = [
  { day: "Mon", time: "6:00 PM", title: "Fundamentals BJJ", level: "beginner", discipline: "BJJ" },
  { day: "Mon", time: "7:30 PM", title: "Advanced No-Gi", level: "advanced", discipline: "BJJ" },
  { day: "Tue", time: "5:30 PM", title: "Kids Karate", level: "kids", discipline: "Karate" },
  { day: "Tue", time: "7:00 PM", title: "Muay Thai pad work", level: "all", discipline: "Muay Thai" },
  { day: "Wed", time: "6:00 PM", title: "Fundamentals BJJ", level: "beginner", discipline: "BJJ" },
  { day: "Wed", time: "7:00 PM", title: "MMA conditioning", level: "all", discipline: "MMA" },
  { day: "Thu", time: "5:30 PM", title: "Kids BJJ", level: "kids", discipline: "BJJ" },
  { day: "Thu", time: "7:00 PM", title: "Women's Muay Thai", level: "beginner", discipline: "Muay Thai" },
  { day: "Fri", time: "6:00 PM", title: "Open mat", level: "all", discipline: "BJJ" },
  { day: "Sat", time: "10:00 AM", title: "Family Karate", level: "all", discipline: "Karate" },
  { day: "Sat", time: "11:30 AM", title: "Sparring (no-gi)", level: "advanced", discipline: "BJJ" },
];

export function ClassScheduleWidget() {
  const [filter, setFilter] = React.useState<string>("all");
  const disciplines = ["all", ...Array.from(new Set(SCHEDULE.map((s) => s.discipline)))];
  return (
    <Card className="overflow-hidden">
      <CardContent className="grid gap-4 p-6">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-display text-lg font-semibold">Weekly schedule</h3>
          <div className="flex flex-wrap gap-1.5">
            {disciplines.map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setFilter(d)}
                aria-pressed={filter === d}
                className={cn(
                  "rounded-full border border-border bg-bg px-3 py-1 text-xs",
                  filter === d && "border-accent bg-accent text-bg",
                )}
              >
                {d}
              </button>
            ))}
          </div>
        </header>
        <div className="grid grid-cols-[60px_repeat(6,1fr)] gap-1.5 overflow-x-auto text-xs">
          <span />
          {DAYS.map((d) => (
            <span key={d} className="text-center font-medium text-muted">{d}</span>
          ))}
          {Array.from({ length: 6 }, (_, i) => {
            const hour = 17 + i;
            return (
              <React.Fragment key={hour}>
                <span className="self-center text-right text-muted">{hour}:00</span>
                {DAYS.map((d) => {
                  const classes = SCHEDULE.filter(
                    (s) => s.day === d && Number(s.time.split(":")[0]) === hour - 12 + 12 && (filter === "all" || s.discipline === filter),
                  );
                  return (
                    <div key={`${d}-${hour}`} className="min-h-14 rounded-md border border-dashed border-border p-1.5">
                      {classes.map((c) => (
                        <div
                          key={c.title}
                          className="rounded bg-accent-soft px-1.5 py-1 text-[10px] leading-tight text-accent"
                        >
                          {c.title}
                        </div>
                      ))}
                    </div>
                  );
                })}
              </React.Fragment>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}

export function TrialFunnelCalculator() {
  const [traffic, setTraffic] = React.useState(500);
  const [currentRate, setCurrentRate] = React.useState(5);
  const [aov, setAov] = React.useState(180);
  const [conversionToMember, setConversionToMember] = React.useState(40);

  const currentTrials = Math.round((traffic * currentRate) / 100);
  const improvedRate = Math.min(currentRate * 2, 25);
  const improvedTrials = Math.round((traffic * improvedRate) / 100);
  const currentMembers = Math.round(currentTrials * (conversionToMember / 100));
  const improvedMembers = Math.round(improvedTrials * (conversionToMember / 100));
  const liftMrr = (improvedMembers - currentMembers) * aov;
  const annualLift = liftMrr * 12;

  return (
    <Card className="overflow-hidden">
      <CardContent className="grid gap-5 p-6">
        <header className="grid gap-2">
          <h3 className="font-display text-lg font-semibold">Intro-offer funnel calculator</h3>
          <p className="text-sm text-muted">Estimate annual revenue lift if you doubled your trial-class conversion rate.</p>
        </header>
        <div className="grid gap-3">
          <NumberRow label="Monthly site visitors" value={traffic} onChange={setTraffic} step={50} min={50} />
          <NumberRow label="Current visitor → trial %" value={currentRate} onChange={setCurrentRate} step={1} min={1} max={25} />
          <NumberRow label="Trial → member %" value={conversionToMember} onChange={setConversionToMember} step={5} min={5} max={90} />
          <NumberRow label="Monthly tuition (avg)" value={aov} onChange={setAov} step={20} min={50} prefix="$" />
        </div>
        <div className="grid gap-3 rounded-md bg-accent-soft p-4">
          <Row label="Current trials / mo" value={currentTrials.toString()} />
          <Row label="With 2× rate" value={improvedTrials.toString()} accent />
          <Row label="Net new members / mo" value={(improvedMembers - currentMembers).toString()} accent />
          <Row label="MRR lift" value={`$${liftMrr.toLocaleString()}`} accent />
          <Row label="Annual lift" value={`$${annualLift.toLocaleString()}`} big />
        </div>
      </CardContent>
    </Card>
  );
}

function NumberRow({
  label,
  value,
  onChange,
  step,
  min = 0,
  max,
  prefix,
}: {
  label: string;
  value: number;
  onChange: (next: number) => void;
  step: number;
  min?: number;
  max?: number;
  prefix?: string;
}) {
  return (
    <label className="grid grid-cols-[1fr_140px] items-center gap-3 text-sm">
      <span className="text-fg">{label}</span>
      <span className="flex items-center gap-1">
        {prefix ? <span className="text-muted">{prefix}</span> : null}
        <Input
          type="number"
          inputMode="numeric"
          step={step}
          min={min}
          max={max}
          value={value}
          onChange={(event) => onChange(Number(event.target.value) || 0)}
          className="h-9"
        />
      </span>
    </label>
  );
}

function Row({ label, value, accent, big }: { label: string; value: string; accent?: boolean; big?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <span className="text-sm text-muted">{label}</span>
      <span
        className={cn(
          "font-mono text-sm font-semibold",
          accent && "text-accent",
          big && "font-display text-xl",
        )}
      >
        {value}
      </span>
    </div>
  );
}

const BELTS = [
  { color: "#ffffff", label: "White", border: "#d4d4d8" },
  { color: "#e5e7eb", label: "Grey" },
  { color: "#fef08a", label: "Yellow" },
  { color: "#fdba74", label: "Orange" },
  { color: "#86efac", label: "Green" },
  { color: "#60a5fa", label: "Blue" },
  { color: "#a78bfa", label: "Purple" },
  { color: "#7c2d12", label: "Brown" },
  { color: "#0a0a0a", label: "Black" },
];

export function BeltTrackerWidget() {
  const [current, setCurrent] = React.useState(2);
  return (
    <Card className="overflow-hidden">
      <CardContent className="grid gap-4 p-6">
        <header className="grid gap-2">
          <h3 className="font-display text-lg font-semibold">Belt tracking preview</h3>
          <p className="text-sm text-muted">Drag the slider — parents see this in the member portal preview.</p>
        </header>
        <div className="grid gap-3">
          <input
            type="range"
            min={0}
            max={BELTS.length - 1}
            value={current}
            onChange={(event) => setCurrent(Number(event.target.value))}
            className="w-full accent-accent"
            aria-label="Current belt"
          />
          <div className="grid grid-cols-9 gap-1">
            {BELTS.map((belt, index) => (
              <div key={belt.label} className="grid gap-1.5">
                <span
                  className="h-3 rounded-full border"
                  style={{ background: belt.color, borderColor: belt.border ?? "transparent" }}
                />
                <span
                  className={cn(
                    "text-center text-[10px]",
                    index === current ? "font-semibold text-accent" : "text-muted",
                  )}
                >
                  {belt.label}
                </span>
              </div>
            ))}
          </div>
          <div className="rounded-md bg-accent-soft p-4 text-sm text-fg">
            <span className="font-semibold text-accent">Current: {BELTS[current]?.label}</span>
            {current < BELTS.length - 1 ? (
              <>
                {" · "}Next promotion: ~{(current + 1) * 4} months training in.
              </>
            ) : (
              <> · Black belt journey takes 8–12 years.</>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export function ParentCommSmsWidget() {
  const [day, setDay] = React.useState(0);
  const messages = [
    {
      day: "Today",
      from: "Del Mar Family Karate",
      text: "Hi Sarah, this is just a quick confirmation: Emma's first trial class is tomorrow at 5:30 PM. Park in the back lot. Gi will be provided.",
    },
    {
      day: "7 days out",
      from: "Del Mar Family Karate",
      text: "Hey Sarah, Emma's belt test is Saturday at 10:00 AM. She's ready! Reply YES to confirm or RESCHED to move it.",
    },
    {
      day: "1 day out",
      from: "Del Mar Family Karate",
      text: "Quick reminder: Emma's belt test tomorrow at 10 AM. Bring her white belt and a water bottle. We can't wait to see her go for yellow!",
    },
  ];
  return (
    <Card className="overflow-hidden">
      <CardContent className="grid gap-4 p-6">
        <header className="grid gap-2">
          <h3 className="font-display text-lg font-semibold">Parent comm SMS preview</h3>
          <p className="text-sm text-muted">Per PLAN.md: two SMS reminders move belt-test attendance from 65% to 92%.</p>
        </header>
        <div className="flex flex-wrap gap-1.5">
          {messages.map((m, index) => (
            <button
              key={m.day}
              type="button"
              onClick={() => setDay(index)}
              aria-pressed={day === index}
              className={cn(
                "rounded-full border border-border bg-bg px-3 py-1 text-xs",
                day === index && "border-accent bg-accent text-bg",
              )}
            >
              {m.day}
            </button>
          ))}
        </div>
        <div className="mx-auto w-full max-w-sm rounded-2xl border-2 border-fg/15 bg-bg p-4 shadow-soft">
          <div className="text-center text-[10px] uppercase tracking-wide text-muted">{messages[day]?.from}</div>
          <div className="mt-2 rounded-2xl rounded-bl-sm bg-accent-soft p-3 text-sm text-fg">
            {messages[day]?.text}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export function BookingFlowWidget() {
  const [step, setStep] = React.useState(0);
  const steps = ["Pick class", "Pick slot", "Confirm"];
  return (
    <Card className="overflow-hidden">
      <CardContent className="grid gap-4 p-6">
        <header className="grid gap-2">
          <h3 className="font-display text-lg font-semibold">Online booking flow</h3>
          <p className="text-sm text-muted">3-step beginner trial booking — Combat Calendar pattern.</p>
        </header>
        <ol className="flex items-center justify-between gap-2">
          {steps.map((s, index) => (
            <li key={s} className="flex flex-1 items-center gap-2">
              <span
                className={cn(
                  "inline-flex size-7 items-center justify-center rounded-full text-xs font-semibold",
                  index <= step ? "bg-accent text-bg" : "bg-accent-soft text-muted",
                )}
              >
                {index < step ? <Check className="size-3.5" /> : index + 1}
              </span>
              <span className={cn("text-xs", index <= step ? "text-fg" : "text-muted")}>{s}</span>
              {index < steps.length - 1 ? <span className="flex-1 border-t border-dashed border-border" /> : null}
            </li>
          ))}
        </ol>
        <div className="min-h-40 rounded-md border border-border bg-accent-soft/40 p-4 text-sm">
          {step === 0 ? (
            <div className="grid gap-2">
              {["Fundamentals BJJ", "Kids Karate", "Muay Thai pad work"].map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setStep(1)}
                  className="rounded-md border border-border bg-bg px-3 py-2 text-left text-sm hover:bg-accent-soft"
                >
                  {c}
                </button>
              ))}
            </div>
          ) : null}
          {step === 1 ? (
            <div className="grid grid-cols-2 gap-2">
              {["Mon 6 PM", "Wed 6 PM", "Fri 6 PM", "Sat 10 AM"].map((slot) => (
                <button
                  key={slot}
                  type="button"
                  onClick={() => setStep(2)}
                  className="rounded-md border border-border bg-bg px-3 py-2 text-sm hover:bg-accent-soft"
                >
                  {slot}
                </button>
              ))}
            </div>
          ) : null}
          {step === 2 ? (
            <div className="grid gap-2 text-sm">
              <p className="text-emerald-600">Booked! Confirmation SMS heading your way.</p>
              <p className="text-muted">No 11-field form. Two taps. That's the entire trial booking.</p>
              <Button variant="outline" onClick={() => setStep(0)} className="w-fit">
                Start over
              </Button>
            </div>
          ) : null}
        </div>
        <div className="flex justify-between gap-3">
          <Button variant="ghost" onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0}>
            Back
          </Button>
          <Button variant="outline" onClick={() => setStep((s) => Math.min(2, s + 1))} disabled={step === 2}>
            Next <ChevronRight className="size-3.5" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export function MemberPortalWidget() {
  return (
    <Card className="overflow-hidden">
      <CardContent className="grid gap-4 p-6">
        <header className="grid gap-2">
          <h3 className="font-display text-lg font-semibold">Member portal preview</h3>
          <p className="text-sm text-muted">What members see after they enroll. Mocked — your real LMS integrates over its own API.</p>
        </header>
        <div className="grid gap-3 rounded-md border border-border bg-bg p-4 shadow-soft">
          <div className="flex items-baseline justify-between gap-3">
            <span className="font-display text-base font-semibold">Welcome back, Emma</span>
            <Badge variant="secondary">Yellow belt</Badge>
          </div>
          <div className="grid gap-2 text-sm">
            <div className="flex items-baseline justify-between border-b border-border pb-2">
              <span>Next class</span>
              <span className="font-mono text-xs">Wed 5:30 PM</span>
            </div>
            <div className="flex items-baseline justify-between border-b border-border pb-2">
              <span>Belt test</span>
              <span className="font-mono text-xs">Sat 10:00 AM</span>
            </div>
            <div className="flex items-baseline justify-between">
              <span>Classes this month</span>
              <span className="font-mono text-xs">12 / 16 goal</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
