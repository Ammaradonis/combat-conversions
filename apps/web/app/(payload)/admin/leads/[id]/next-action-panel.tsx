"use client";

import * as React from "react";

import { NextBestActionCard, toast } from "@cc/ui";

import type { Suggestion } from "@cc/ai/next-best-action";

export function NextActionPanel({ leadId, initialSuggestion }: { leadId: string; initialSuggestion: Suggestion }) {
  const [suggestion, setSuggestion] = React.useState(initialSuggestion);

  async function record(decision: "do_it" | "edit_first" | "dismiss") {
    const response = await fetch(`/api/crm/next-best-action/${leadId}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ decision, suggestion }),
    });
    if (!response.ok) {
      toast({ title: "Could not record feedback", intent: "destructive" });
      return;
    }
    toast({ title: "Next action feedback recorded", intent: "success" });
    if (decision === "dismiss") {
      const refreshed = await fetch(`/api/crm/next-best-action/${leadId}`, { cache: "no-store" });
      if (refreshed.ok) {
        const payload = (await refreshed.json()) as { suggestion: Suggestion };
        setSuggestion(payload.suggestion);
      }
    }
  }

  return (
    <NextBestActionCard
      action={suggestion.action}
      reason={suggestion.reason}
      confidence={suggestion.confidence}
      onDoIt={() => void record("do_it")}
      onEditFirst={() => void record("edit_first")}
      onDismiss={() => void record("dismiss")}
    />
  );
}
