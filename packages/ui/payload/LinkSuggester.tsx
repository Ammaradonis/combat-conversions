"use client";

// E-26 — Embedding-driven internal linking. Custom Payload Lexical extension
// surfaces high-relevance internal-link suggestions when the editor presses
// Cmd+L in a paragraph. Phase 7 ships the UI shell + suggestion contract; the
// embedding query + Haiku re-rank step wires up in Phase 8 against
// `project_embeddings`, `journal_embeddings`, and `programmatic_page_embeddings`.

import * as React from "react";

import { ChevronRight, Link2 } from "lucide-react";

import { Button } from "../primitives";
import { cn } from "../lib/cn";

export type LinkSuggestion = {
  id: string;
  targetSlug: string;
  targetTitle: string;
  targetKind: "project" | "journal" | "service" | "programmatic" | "page";
  suggestedAnchor: string;
  similarity: number;
  rationale?: string;
};

type Props = {
  paragraphText: string;
  fetchSuggestions: (paragraph: string, signal: AbortSignal) => Promise<LinkSuggestion[]>;
  onInsert: (suggestion: LinkSuggestion) => void;
  onClose: () => void;
  className?: string;
};

export function LinkSuggester({ paragraphText, fetchSuggestions, onInsert, onClose, className }: Props) {
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [suggestions, setSuggestions] = React.useState<LinkSuggestion[]>([]);
  const [preview, setPreview] = React.useState<LinkSuggestion | null>(null);

  React.useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    fetchSuggestions(paragraphText, controller.signal)
      .then((result) => setSuggestions(result.slice(0, 5)))
      .catch((reason) => {
        if (reason?.name === "AbortError") return;
        setError(reason?.message ?? "Failed to fetch suggestions");
      })
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, [paragraphText, fetchSuggestions]);

  return (
    <div
      className={cn(
        "w-96 overflow-hidden rounded-md border border-border bg-bg shadow-overlay",
        className,
      )}
      role="dialog"
      aria-label="Internal link suggestions"
    >
      <header className="flex items-center justify-between border-b border-border px-4 py-2.5">
        <div className="inline-flex items-center gap-2 text-sm font-medium">
          <Link2 className="size-3.5 text-accent" /> Link suggestions
        </div>
        <Button variant="ghost" size="sm" onClick={onClose} aria-label="Close link suggester">
          esc
        </Button>
      </header>
      <p className="border-b border-border bg-accent-soft/30 px-4 py-2 text-xs text-muted">
        For the paragraph: <span className="font-medium text-fg">"{paragraphText.slice(0, 90).trim()}{paragraphText.length > 90 ? "…" : ""}"</span>
      </p>
      {loading ? (
        <div className="grid gap-2 p-4 text-sm text-muted">Embedding the paragraph and ranking 20 → 5 with Haiku…</div>
      ) : null}
      {error ? (
        <div className="grid gap-2 p-4 text-sm text-oxblood">{error}</div>
      ) : null}
      {!loading && suggestions.length === 0 ? (
        <div className="grid gap-2 p-4 text-sm text-muted">No high-confidence suggestions for this paragraph yet.</div>
      ) : null}
      <ul className="max-h-72 overflow-y-auto">
        {suggestions.map((suggestion) => {
          const isActive = preview?.id === suggestion.id;
          return (
            <li key={suggestion.id} className={cn("border-b border-border last:border-0", isActive && "bg-accent-soft/30")}>
              <div className="grid gap-2 p-3">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="text-sm font-medium">{suggestion.targetTitle}</span>
                  <span className="font-mono text-xs text-muted">sim {(suggestion.similarity * 100).toFixed(0)}%</span>
                </div>
                <p className="text-xs text-muted">
                  Suggested anchor: <span className="font-mono text-fg">"{suggestion.suggestedAnchor}"</span>
                </p>
                {suggestion.rationale ? <p className="text-xs text-muted">{suggestion.rationale}</p> : null}
                <div className="flex items-center justify-between gap-2 pt-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setPreview(suggestion)}
                    aria-pressed={isActive}
                  >
                    Preview <ChevronRight className="size-3" />
                  </Button>
                  <Button variant="default" size="sm" onClick={() => onInsert(suggestion)}>
                    Insert link
                  </Button>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
