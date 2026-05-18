"use client";

// CIE-02: Guided Comparator Tours / Highlight Moments.
// Compact segmented control above a Comparator embed. Clicking a moment
// animates scroll + divider to the target ratio via a custom event the
// Comparator listens for (set on window for cross-instance signal).

import * as React from "react";

import { Button } from "@cc/ui";
import { Play, X } from "lucide-react";

import { cn } from "@/lib/cn";

export type GuidedMoment = {
  label: string;
  description: string;
  scrollRatio: number;
  dividerRatio: number;
  deviceMode: "desktop" | "tablet" | "mobile";
};

type Props = {
  projectId: string;
  moments: GuidedMoment[];
  className?: string;
};

export function GuidedDemoRail({ projectId, moments, className }: Props) {
  const [active, setActive] = React.useState<number | null>(null);
  const [explanation, setExplanation] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (active === null) return;
    const timer = window.setTimeout(() => setExplanation(null), 4000);
    return () => window.clearTimeout(timer);
  }, [active]);

  function playMoment(index: number) {
    const moment = moments[index];
    if (!moment) return;
    setActive(index);
    setExplanation(moment.description);
    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("cc:guided-moment", {
          detail: {
            projectId,
            scrollRatio: moment.scrollRatio,
            dividerRatio: moment.dividerRatio,
            deviceMode: moment.deviceMode,
            label: moment.label,
          },
        }),
      );
    }
  }

  if (moments.length === 0) return null;

  return (
    <div className={cn("relative grid gap-3", className)}>
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted">
          <Play className="size-3" /> Play guided demo
        </span>
        <div className="flex flex-wrap gap-1.5">
          {moments.map((moment, index) => (
            <button
              key={`${moment.label}-${index}`}
              type="button"
              aria-pressed={active === index}
              onClick={() => playMoment(index)}
              className={cn(
                "rounded-full border border-border bg-bg px-3 py-1.5 text-xs font-medium transition hover:bg-accent-soft",
                active === index && "border-accent bg-accent text-bg shadow-soft",
              )}
            >
              {moment.label}
            </button>
          ))}
        </div>
      </div>
      {explanation ? (
        <div
          role="status"
          className="pointer-events-none absolute -bottom-12 left-0 right-0 mx-auto flex max-w-md items-center gap-2 rounded-md border border-border bg-bg px-3 py-2 text-xs text-fg shadow-overlay"
        >
          <span className="flex-1">{explanation}</span>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Dismiss"
            className="pointer-events-auto size-6"
            onClick={() => setExplanation(null)}
          >
            <X className="size-3" />
          </Button>
        </div>
      ) : null}
    </div>
  );
}
