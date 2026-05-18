"use client";

// Academy Revenue Leak Calculator (PLAN.md §8.11, CIE-26). Sits before the
// audit form as a lightweight calculator. Outputs are conservative and show
// assumptions; no binding financial promise.

import * as React from "react";

import { Card, CardContent, Input, Switch } from "@cc/ui";

import { calculateRevenueLeak, type RevenueOutput } from "@cc/ai/revenue";

type Props = {
  onEstimate?: (estimate: { low: number; high: number; confidence: number }) => void;
};

const DEFAULT_INPUTS = {
  averageStudentMonthlyValueUsd: 180,
  monthlyWebsiteVisits: 1200,
  monthlyLeads: 24,
  closeRate: 0.35,
  niche: "bjj",
  hasOnlineBooking: false,
  mobileLcpMs: 3200,
  trialFormFieldCount: 9,
  trustSignalsPresent: 1,
};

export function RevenueLeakCalculator({ onEstimate }: Props) {
  const [inputs, setInputs] = React.useState(DEFAULT_INPUTS);
  const result = React.useMemo<RevenueOutput | null>(() => {
    try {
      return calculateRevenueLeak(inputs);
    } catch {
      return null;
    }
  }, [inputs]);

  React.useEffect(() => {
    if (!result || !onEstimate) return;
    onEstimate({
      low: result.projectedMonthlyLiftLow,
      high: result.projectedMonthlyLiftHigh,
      confidence: result.confidenceScore,
    });
  }, [result, onEstimate]);

  return (
    <Card className="overflow-hidden">
      <CardContent className="grid gap-4 p-5">
        <header>
          <h3 className="font-display text-lg font-semibold">Academy Revenue Leak Calculator</h3>
          <p className="text-xs text-muted">
            Estimate the monthly revenue likely leaking through slow pages, weak CTAs, missing booking, and form
            friction. Conservative — treat it as a directional signal, not a guarantee.
          </p>
        </header>
        <div className="grid gap-2 md:grid-cols-2">
          <NumberField
            label="Average student value / mo ($)"
            value={inputs.averageStudentMonthlyValueUsd}
            onChange={(value) => setInputs({ ...inputs, averageStudentMonthlyValueUsd: value })}
          />
          <NumberField
            label="Monthly website visits"
            value={inputs.monthlyWebsiteVisits}
            onChange={(value) => setInputs({ ...inputs, monthlyWebsiteVisits: value })}
          />
          <NumberField
            label="Monthly leads"
            value={inputs.monthlyLeads}
            onChange={(value) => setInputs({ ...inputs, monthlyLeads: value })}
          />
          <NumberField
            label="Close rate (0–1)"
            value={inputs.closeRate}
            step={0.05}
            onChange={(value) => setInputs({ ...inputs, closeRate: value })}
          />
          <NumberField
            label="Mobile LCP (ms)"
            value={inputs.mobileLcpMs}
            onChange={(value) => setInputs({ ...inputs, mobileLcpMs: value })}
          />
          <NumberField
            label="Trial form fields"
            value={inputs.trialFormFieldCount}
            onChange={(value) => setInputs({ ...inputs, trialFormFieldCount: value })}
          />
          <NumberField
            label="Trust signals visible"
            value={inputs.trustSignalsPresent}
            onChange={(value) => setInputs({ ...inputs, trustSignalsPresent: value })}
          />
          <label className="flex items-center justify-between gap-3 rounded-md border border-border px-3 py-2 text-sm">
            <span>Has online booking</span>
            <Switch
              checked={inputs.hasOnlineBooking}
              onCheckedChange={(value) => setInputs({ ...inputs, hasOnlineBooking: value })}
            />
          </label>
        </div>
        {result ? (
          <div className="grid gap-2 rounded-md bg-accent-soft/40 p-3">
            <p className="text-sm">
              Estimated monthly leak:
              <span className="ml-2 font-mono font-semibold text-accent">
                ${result.projectedMonthlyLiftLow.toLocaleString()}–${result.projectedMonthlyLiftHigh.toLocaleString()}/mo
              </span>
            </p>
            <p className="text-xs text-muted">
              Trial increase potential: +{result.estimatedTrialIncreasePct}% · Mobile conversion lift: +
              {result.estimatedMobileConversionLiftPct}% · Confidence: {(result.confidenceScore * 100).toFixed(0)}%
            </p>
            <details className="text-xs text-muted">
              <summary className="cursor-pointer text-fg">Show assumptions</summary>
              <ul className="mt-2 list-disc pl-5 text-[11px]">
                {result.caveats.map((caveat) => (
                  <li key={caveat}>{caveat}</li>
                ))}
              </ul>
            </details>
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}

function NumberField({
  label,
  value,
  step = 1,
  onChange,
}: {
  label: string;
  value: number;
  step?: number;
  onChange: (value: number) => void;
}) {
  return (
    <label className="grid gap-1 text-xs">
      <span>{label}</span>
      <Input
        type="number"
        inputMode="numeric"
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value) || 0)}
        className="h-9"
      />
    </label>
  );
}
