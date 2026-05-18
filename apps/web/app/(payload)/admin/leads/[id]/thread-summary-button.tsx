"use client";

import * as React from "react";

import { Button, toast } from "@cc/ui";

import type { ThreadSummary } from "@cc/ai/thread-summary";

export function ThreadSummaryButton({ threadId }: { threadId: string }) {
  const [summary, setSummary] = React.useState<ThreadSummary | null>(null);
  const [pending, setPending] = React.useState(false);

  async function summarize() {
    setPending(true);
    const response = await fetch(`/api/crm/email-threads/${threadId}/summary`, { method: "POST" });
    setPending(false);
    if (!response.ok) {
      toast({ title: "Summary failed", intent: "destructive" });
      return;
    }
    const payload = (await response.json()) as { summary: ThreadSummary };
    setSummary(payload.summary);
  }

  return (
    <div className="grid gap-2">
      <Button variant="outline" size="sm" onClick={() => void summarize()} disabled={pending}>
        Summarize
      </Button>
      {summary ? (
        <div className="rounded-md bg-accent-soft p-3 text-sm">
          <p className="font-medium">{summary.sentiment}</p>
          <p className="mt-1 text-muted">{summary.tldr}</p>
          {summary.openQuestions.length ? (
            <ul className="mt-2 list-inside list-disc text-muted">
              {summary.openQuestions.map((question) => (
                <li key={question}>{question}</li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
