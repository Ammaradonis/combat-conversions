"use client";

import * as React from "react";

import { Award, Circle, Flame, Mail, MessageSquare, Target } from "lucide-react";

import { cn } from "../lib/cn";
import { Badge, Progress } from "../primitives";

export type CrmLeadBelt = "white" | "blue" | "purple" | "brown" | "black";

const BELT_META: Record<CrmLeadBelt, { label: string; className: string }> = {
  white: { label: "White Belt", className: "border-border bg-bg text-fg" },
  blue: { label: "Blue Belt", className: "bg-accent-soft text-accent" },
  purple: { label: "Purple Belt", className: "bg-[#eee5ff] text-[#5b21b6]" },
  brown: { label: "Brown Belt", className: "bg-[#f3e8dc] text-[#7c2d12]" },
  black: { label: "Black Belt", className: "bg-fg text-bg" },
};

export function CrmLeadBeltBadge({ belt, className }: { belt: CrmLeadBelt; className?: string }) {
  const meta = BELT_META[belt];
  return (
    <Badge variant="outline" className={cn("gap-1.5", meta.className, className)}>
      <Award className="size-3.5" />
      {meta.label}
    </Badge>
  );
}

export function LeadScoreMeter({
  score,
  belt,
  className,
}: {
  score: number;
  belt: CrmLeadBelt;
  className?: string;
}) {
  return (
    <div className={cn("grid gap-2", className)}>
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm font-medium">Intent score</span>
        <span className="font-mono text-sm">{score}</span>
      </div>
      <Progress value={Math.min(100, score)} />
      <CrmLeadBeltBadge belt={belt} />
    </div>
  );
}

export type NextBestActionCardProps = {
  action: string;
  reason: string;
  confidence: number;
  onDoIt?: () => void;
  onEditFirst?: () => void;
  onDismiss?: () => void;
};

export function NextBestActionCard({
  action,
  reason,
  confidence,
  onDoIt,
  onEditFirst,
  onDismiss,
}: NextBestActionCardProps) {
  return (
    <section className="rounded-md border border-border bg-bg p-4 shadow-soft">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Flame className="size-4 text-oxblood" />
          <h2 className="text-base font-semibold">Next best action</h2>
        </div>
        <span className="rounded-full bg-accent-soft px-2 py-1 font-mono text-xs text-accent">
          {Math.round(confidence * 100)}%
        </span>
      </div>
      <p className="mt-2 text-sm font-medium capitalize">{action.replaceAll("_", " ")}</p>
      <p className="mt-2 text-sm leading-6 text-muted">{reason}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" className="rounded-md bg-accent px-3 py-2 text-sm font-medium text-bg" onClick={onDoIt}>
          Do it
        </button>
        <button type="button" className="rounded-md border border-border px-3 py-2 text-sm font-medium" onClick={onEditFirst}>
          Edit first
        </button>
        <button type="button" className="rounded-md px-3 py-2 text-sm text-muted hover:bg-accent-soft" onClick={onDismiss}>
          Dismiss
        </button>
      </div>
    </section>
  );
}

export function ActivityIcon({ type }: { type: string }) {
  const Icon = type.includes("email") ? Mail : type.includes("sms") ? MessageSquare : type.includes("call") ? Target : Circle;
  return <Icon className="size-4 text-accent" aria-hidden />;
}
