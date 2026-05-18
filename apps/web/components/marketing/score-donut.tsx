"use client";

import * as React from "react";

import { Card } from "@cc/ui";

import { cn } from "@/lib/cn";

type Props = {
  value: number;
  label: string;
  sublabel?: string;
  className?: string;
};

export function ScoreDonut({ value, label, sublabel, className }: Props) {
  const clamped = Math.max(0, Math.min(100, value));
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;
  const tone = clamped >= 80 ? "stroke-emerald-500" : clamped >= 60 ? "stroke-amber-500" : "stroke-oxblood";
  return (
    <Card className={cn("flex items-center gap-5 p-6", className)}>
      <svg viewBox="0 0 144 144" className="size-32">
        <circle cx="72" cy="72" r={radius} fill="none" className="stroke-border" strokeWidth="10" />
        <circle
          cx="72"
          cy="72"
          r={radius}
          fill="none"
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className={cn("transition-[stroke-dashoffset] duration-700", tone)}
          transform="rotate(-90 72 72)"
        />
      </svg>
      <div className="grid gap-1">
        <span className="font-display text-5xl font-semibold leading-none">{clamped}</span>
        <span className="text-sm font-medium uppercase tracking-wide text-muted">{label}</span>
        {sublabel ? <span className="text-xs text-muted">{sublabel}</span> : null}
      </div>
    </Card>
  );
}
