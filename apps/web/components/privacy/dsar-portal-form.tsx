"use client";

import * as React from "react";

import { Button, Card, CardContent, Input, toast } from "@cc/ui";

export function DsarPortalForm() {
  const [email, setEmail] = React.useState("");
  const [requestType, setRequestType] = React.useState<"export" | "delete" | "restrict">("export");
  const [pending, setPending] = React.useState(false);
  const [link, setLink] = React.useState<string | null>(null);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    try {
      const response = await fetch("/api/privacy/dsar", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, requestType }),
      });
      const payload = (await response.json().catch(() => null)) as { ok: boolean; link?: string; error?: string } | null;
      if (!response.ok || !payload?.ok) {
        toast({ title: "Couldn't queue the request", description: payload?.error ?? "Try again shortly.", intent: "destructive" });
        return;
      }
      setLink(payload.link ?? null);
      toast({ title: "Check your inbox", description: "We just sent a verification link to confirm this request." });
    } finally {
      setPending(false);
    }
  }

  return (
    <Card className="overflow-hidden">
      <CardContent className="grid gap-4 p-6">
        <form onSubmit={submit} className="grid gap-3">
          <label className="grid gap-1.5">
            <span className="text-xs font-medium uppercase tracking-wide text-muted">Email on file</span>
            <Input
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="email"
            />
          </label>
          <fieldset className="grid gap-2 rounded-md border border-border p-3 text-sm">
            <legend className="px-1 text-xs uppercase text-muted">Request type</legend>
            {(
              [
                { value: "export", label: "Export — receive a JSON copy of every row tied to me." },
                { value: "delete", label: "Delete — purge every row across leads, chat, recordings (retention exceptions noted)." },
                { value: "restrict", label: "Restrict — block any future automation while keeping the record." },
              ] as const
            ).map((option) => (
              <label key={option.value} className="flex items-start gap-2">
                <input
                  type="radio"
                  name="requestType"
                  value={option.value}
                  checked={requestType === option.value}
                  onChange={() => setRequestType(option.value)}
                />
                <span className="text-sm">{option.label}</span>
              </label>
            ))}
          </fieldset>
          <Button type="submit" disabled={pending} className="w-fit">
            {pending ? "Sending verification…" : "Send verification email"}
          </Button>
        </form>
        {link ? (
          <div className="rounded-md border border-dashed border-border p-3 text-xs text-muted">
            <p className="font-medium text-fg">Dev preview — magic link</p>
            <p>
              In production this link is emailed via Resend. For QA:{" "}
              <a className="text-accent underline" href={link}>
                {link}
              </a>
            </p>
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
