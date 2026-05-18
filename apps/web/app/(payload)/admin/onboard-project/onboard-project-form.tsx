"use client";

import { type FormEvent, useMemo, useState } from "react";
type StepStatus = "queued" | "running" | "succeeded" | "skipped" | "failed";

type StepLog = {
  id: string;
  label: string;
  status: StepStatus;
  summary: string;
  startedAt?: string;
  completedAt?: string;
  remediationUrl?: string;
};

type OnboardResponse = {
  ok: boolean;
  slug?: string;
  manifestPath?: string;
  nextCommand?: string;
  steps?: StepLog[];
  health?: {
    ok: boolean;
    lastKnownGoodHash: string;
    performanceDeltaStatus: string;
  };
  error?: string;
};

const nicheOptions = [
  ["bjj", "BJJ"],
  ["mma", "MMA"],
  ["muay_thai", "Muay Thai"],
  ["krav_maga", "Krav Maga"],
  ["karate", "Karate"],
  ["taekwondo", "Taekwondo"],
  ["kickboxing", "Kickboxing"],
  ["mixed", "Mixed"],
  ["judo", "Judo"],
  ["wrestling", "Wrestling"],
] as const;

const defaultSteps: StepLog[] = [
  {
    id: "cloudflare-projects",
    label: "Create Cloudflare Pages projects",
    status: "queued",
    summary: "Waiting to run.",
  },
  {
    id: "dns",
    label: "Provision custom domains and DNS",
    status: "queued",
    summary: "Waiting to run.",
  },
  {
    id: "scaffold",
    label: "Scaffold GitHub snapshot repositories",
    status: "queued",
    summary: "Waiting to run.",
  },
  {
    id: "seed",
    label: "Seed Payload project metadata",
    status: "queued",
    summary: "Waiting to run.",
  },
  {
    id: "deploy-hooks",
    label: "Trigger initial deploy hooks",
    status: "queued",
    summary: "Waiting to run.",
  },
  {
    id: "health",
    label: "Run snapshot health and performance baseline",
    status: "queued",
    summary: "Waiting to run.",
  },
];

export function OnboardProjectForm() {
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<OnboardResponse | null>(null);
  const steps = result?.steps ?? defaultSteps;
  const statusCounts = useMemo(
    () => ({
      succeeded: steps.filter((step) => step.status === "succeeded").length,
      skipped: steps.filter((step) => step.status === "skipped").length,
      failed: steps.filter((step) => step.status === "failed").length,
    }),
    [steps],
  );

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setPending(true);
    setResult(null);
    const payload = Object.fromEntries(form.entries());
    const response = await fetch("/api/admin/snapshots/onboard", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
    });
    const json = (await response.json()) as OnboardResponse;
    setResult(json);
    setPending(false);
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,0.9fr)_minmax(420px,1.1fr)]">
      <form
        onSubmit={submit}
        className="border-border bg-bg shadow-soft grid gap-4 rounded-md border p-5"
      >
        <Field label="Client name" name="clientName" defaultValue="Demo Academy" required />
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Slug" name="slug" defaultValue="demo" />
          <label className="grid gap-1 text-sm font-medium">
            Niche
            <select
              name="niche"
              defaultValue="bjj"
              className="border-border bg-bg h-10 rounded-md border px-3 text-sm"
            >
              {nicheOptions.map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
        </div>
        <Field label="Location" name="location" defaultValue="San Diego, CA" required />
        <Field label="Old URL" name="oldUrl" defaultValue="https://old-demo.example.com" required />
        <Field
          label="New repo URL or static export path"
          name="newRepoUrl"
          defaultValue="snapshots/demo/new"
          required
        />
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Before label" name="oldLabel" defaultValue="Before" />
          <Field label="After label" name="newLabel" defaultValue="After" />
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <label className="grid gap-1 text-sm font-medium">
            Testimonial
            <select
              name="testimonialStatus"
              defaultValue="pending"
              className="border-border bg-bg h-10 rounded-md border px-3 text-sm"
            >
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="none">None</option>
            </select>
          </label>
          <label className="grid gap-1 text-sm font-medium">
            Launch visibility
            <select
              name="launchVisibility"
              defaultValue="draft"
              className="border-border bg-bg h-10 rounded-md border px-3 text-sm"
            >
              <option value="draft">Draft</option>
              <option value="public">Public</option>
            </select>
          </label>
        </div>
        <button
          type="submit"
          disabled={pending}
          className="bg-accent text-bg hover:bg-accent/90 mt-2 inline-flex h-11 items-center justify-center rounded-md px-4 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pending ? "Running onboarding..." : "Run onboarding"}
        </button>
        {result?.error ? <p className="text-oxblood text-sm font-medium">{result.error}</p> : null}
      </form>

      <section className="grid content-start gap-4">
        <div className="border-border bg-bg shadow-soft grid gap-3 rounded-md border p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold">Run status</h2>
              <p className="text-muted text-sm">
                {result?.slug ? `Project ${result.slug}` : "No run yet"}
              </p>
            </div>
            <span
              className={statusPill(
                result?.ok ? "succeeded" : statusCounts.failed ? "failed" : "queued",
              )}
            >
              {result ? (result.ok ? "Ready" : "Needs attention") : "Queued"}
            </span>
          </div>
          <div className="grid gap-2 text-sm">
            {result?.manifestPath ? <Meta label="Manifest" value={result.manifestPath} /> : null}
            {result?.health?.lastKnownGoodHash ? (
              <Meta label="Last-known-good" value={result.health.lastKnownGoodHash} />
            ) : null}
            {result?.health?.performanceDeltaStatus ? (
              <Meta label="Delta pipeline" value={result.health.performanceDeltaStatus} />
            ) : null}
            {result?.nextCommand ? <Meta label="Verify" value={result.nextCommand} /> : null}
          </div>
        </div>

        <ol className="grid gap-3">
          {steps.map((step) => (
            <li key={step.id} className="border-border bg-bg shadow-soft rounded-md border p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-medium">{step.label}</h3>
                  <p className="text-muted mt-1 text-sm leading-6">{step.summary}</p>
                </div>
                <span className={statusPill(step.status)}>{step.status}</span>
              </div>
              {step.remediationUrl ? (
                <a
                  className="text-accent mt-3 inline-flex text-sm font-medium"
                  href={step.remediationUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  Remediation
                </a>
              ) : null}
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}

function Field({
  label,
  name,
  defaultValue,
  required = false,
}: {
  label: string;
  name: string;
  defaultValue?: string;
  required?: boolean;
}) {
  return (
    <label className="grid gap-1 text-sm font-medium">
      {label}
      <input
        name={name}
        defaultValue={defaultValue}
        required={required}
        className="border-border bg-bg focus:border-accent h-10 rounded-md border px-3 text-sm outline-none transition"
      />
    </label>
  );
}

function Meta({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-accent-soft/50 grid gap-1 rounded-md p-3">
      <span className="text-muted text-xs font-medium uppercase tracking-wide">{label}</span>
      <code className="text-fg break-all text-xs">{value}</code>
    </div>
  );
}

function statusPill(status: StepStatus) {
  const base = "inline-flex h-7 items-center rounded-md px-2.5 text-xs font-medium capitalize";
  if (status === "succeeded") return `${base} bg-green-100 text-green-800`;
  if (status === "failed") return `${base} bg-red-100 text-red-800`;
  if (status === "skipped") return `${base} bg-amber-100 text-amber-800`;
  if (status === "running") return `${base} bg-blue-100 text-blue-800`;
  return `${base} bg-accent-soft text-muted`;
}
