"use client";

import * as React from "react";

import { Button, Card, CardContent, toast } from "@cc/ui";

type Variant = {
  id: string;
  label: string;
  description: string;
  primarySlot: "hero" | "schedule" | "offer" | "cta";
  estimatedImpact: {
    trialIncreasePct: number;
    monthlyLiftLowUsd: number;
    monthlyLiftHighUsd: number;
  };
};

type Props = {
  sandboxId: string;
  niche: string;
};

export function SandboxVariants({ sandboxId, niche }: Props) {
  const [variants, setVariants] = React.useState<Variant[]>([]);
  const [picked, setPicked] = React.useState<string[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    let active = true;
    void (async () => {
      const response = await fetch("/api/sandbox", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ auditRequestId: sandboxId, niche }),
      });
      if (!response.ok) {
        setLoading(false);
        toast({ title: "Sandbox unavailable", intent: "destructive" });
        return;
      }
      const payload = (await response.json()) as { variants: Variant[] };
      if (!active) return;
      setVariants(payload.variants);
      setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, [sandboxId, niche]);

  async function recordPreference(variantId: string) {
    setPicked((current) => (current.includes(variantId) ? current : [...current, variantId]));
    await fetch("/api/sandbox?action=record", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ sandboxId, variantId, preferenceWeight: 1 }),
    }).catch(() => {});
  }

  if (loading) return <p className="text-sm text-muted">Generating sandbox variants…</p>;
  if (variants.length === 0) return <p className="text-sm text-muted">No variants available right now.</p>;

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {variants.map((variant) => {
        const isPicked = picked.includes(variant.id);
        return (
          <Card key={variant.id} className="overflow-hidden">
            <CardContent className="grid gap-3 p-5">
              <header>
                <span className="text-xs font-medium uppercase tracking-wide text-accent">{variant.primarySlot}</span>
                <h3 className="font-display text-lg font-semibold leading-tight">{variant.label}</h3>
              </header>
              <p className="text-sm text-muted">{variant.description}</p>
              <div className="grid gap-1 rounded-md bg-accent-soft/40 p-3 text-xs">
                <span>Trial lift estimate: +{variant.estimatedImpact.trialIncreasePct}%</span>
                <span>
                  Monthly lift: ${variant.estimatedImpact.monthlyLiftLowUsd.toLocaleString()}–$
                  {variant.estimatedImpact.monthlyLiftHighUsd.toLocaleString()}
                </span>
              </div>
              <Button
                size="sm"
                variant={isPicked ? "secondary" : "default"}
                onClick={() => recordPreference(variant.id)}
              >
                {isPicked ? "Saved as preference" : "Save as preference"}
              </Button>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
