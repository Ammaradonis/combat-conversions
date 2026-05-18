"use client";

import * as React from "react";

import { useRouter } from "next/navigation";

import { Input, toast } from "@cc/ui";

import { NICHES } from "@/lib/content/niches";
import { RevenueLeakCalculator } from "@/components/marketing/revenue-leak-calculator";

type Props = {
  defaultKitSlug?: string | undefined;
};

export function AuditForm({ defaultKitSlug }: Props) {
  const router = useRouter();
  const [pending, setPending] = React.useState(false);
  const [revenueEstimate, setRevenueEstimate] = React.useState<{ low: number; high: number } | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const url = String(data.get("url") ?? "");
    const email = String(data.get("email") ?? "");
    const niche = String(data.get("niche") ?? "");
    setPending(true);
    try {
      const response = await fetch("/api/audit-requests", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          url,
          email,
          niche,
          source: "form",
        }),
      });
      const payload = (await response.json().catch(() => null)) as { auditRequestId?: string; resultPath?: string; error?: string } | null;
      if (!response.ok || !payload?.auditRequestId) {
        toast({ title: "Couldn't queue the audit", description: payload?.error ?? "Try again in a minute.", intent: "destructive" });
        return;
      }
      toast({ title: "Audit queued", description: "We'll email when it's ready (≤ 48 hours)." });
      router.push(payload.resultPath ?? `/audit/${payload.auditRequestId}`);
    } catch (error) {
      toast({
        title: "Network error",
        description: error instanceof Error ? error.message : "unknown",
        intent: "destructive",
      });
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="grid gap-6">
      <RevenueLeakCalculator onEstimate={setRevenueEstimate} />
      <form onSubmit={handleSubmit} className="grid max-w-xl gap-3 rounded-md border border-border bg-bg p-4 shadow-overlay">
        {revenueEstimate ? (
          <p className="rounded-md bg-accent-soft p-3 text-xs text-accent">
            We estimate <span className="font-semibold">${revenueEstimate.low.toLocaleString()}-${revenueEstimate.high.toLocaleString()}/mo</span> in leakage from the inputs above. Submit your URL below for a real measurement.
          </p>
        ) : null}
        {defaultKitSlug ? (
          <input type="hidden" name="kit" value={defaultKitSlug} />
        ) : null}
        <label className="grid gap-1.5">
          <span className="text-xs font-medium uppercase tracking-wide text-muted">Your academy URL</span>
          <Input name="url" type="url" placeholder="https://youracademy.com" required />
        </label>
        <label className="grid gap-1.5">
          <span className="text-xs font-medium uppercase tracking-wide text-muted">Email (for the report)</span>
          <Input name="email" type="email" placeholder="you@academy.com" required />
        </label>
        <label className="grid gap-1.5">
          <span className="text-xs font-medium uppercase tracking-wide text-muted">Niche</span>
          <select name="niche" className="flex h-11 w-full appearance-none rounded-md border border-border bg-bg px-3 text-sm" required>
            {NICHES.map((n) => (
              <option key={n.slug} value={n.slug}>{n.title}</option>
            ))}
          </select>
        </label>
        <button
          type="submit"
          disabled={pending}
          className="mt-2 inline-flex h-12 items-center justify-center rounded-md bg-accent px-6 text-sm font-medium text-bg shadow-soft transition hover:-translate-y-0.5 disabled:opacity-60"
        >
          {pending ? "Queuing…" : "Get my free audit"}
        </button>
        <p className="text-xs text-muted">No card, no commitment. We respond in 48 hours.</p>
      </form>
    </div>
  );
}
