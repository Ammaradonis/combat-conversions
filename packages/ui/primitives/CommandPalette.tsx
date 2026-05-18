"use client";

// PLAN.md §7.9 — Cmd+K palette. Triggered by cmd/ctrl+k. Keyboard navigation
// with up/down + enter, recent searches in sessionStorage, suggested queries
// shown when input is empty. In production this fetches the AI search route
// (Phase 8) — for now we accept results via props for SSR compatibility.

import * as React from "react";

import { Search } from "lucide-react";

import { cn } from "../lib/cn";

export type PaletteEntry = {
  id: string;
  title: string;
  href: string;
  kind: "project" | "service" | "journal" | "location" | "playground" | "page";
  hint?: string;
};

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  entries: PaletteEntry[];
  suggested?: string[];
  onNavigate: (href: string) => void;
  recentKey?: string;
};

const KIND_LABEL: Record<PaletteEntry["kind"], string> = {
  project: "Project",
  service: "Service",
  journal: "Journal",
  location: "Location",
  playground: "Widget",
  page: "Page",
};

export function CommandPalette({
  open,
  onOpenChange,
  entries,
  suggested,
  onNavigate,
  recentKey = "cc-cmdk-recent",
}: Props) {
  const [query, setQuery] = React.useState("");
  const [active, setActive] = React.useState(0);
  const [recent, setRecent] = React.useState<string[]>([]);
  const inputRef = React.useRef<HTMLInputElement | null>(null);

  React.useEffect(() => {
    if (!open) return;
    setQuery("");
    setActive(0);
    if (typeof window !== "undefined") {
      try {
        const stored = window.sessionStorage.getItem(recentKey);
        if (stored) setRecent(JSON.parse(stored));
      } catch {
        // ignore
      }
      const id = window.requestAnimationFrame(() => inputRef.current?.focus());
      return () => window.cancelAnimationFrame(id);
    }
  }, [open, recentKey]);

  const filtered = React.useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return entries.slice(0, 12);
    return entries
      .filter(
        (entry) =>
          entry.title.toLowerCase().includes(trimmed) ||
          (entry.hint?.toLowerCase().includes(trimmed) ?? false) ||
          entry.kind.toLowerCase().includes(trimmed),
      )
      .slice(0, 14);
  }, [entries, query]);

  React.useEffect(() => {
    setActive(0);
  }, [filtered.length]);

  function commit(entry: PaletteEntry) {
    if (typeof window !== "undefined") {
      const next = [entry.title, ...recent.filter((r) => r !== entry.title)].slice(0, 6);
      window.sessionStorage.setItem(recentKey, JSON.stringify(next));
    }
    onOpenChange(false);
    onNavigate(entry.href);
  }

  function handleKey(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((value) => Math.min(value + 1, filtered.length - 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((value) => Math.max(value - 1, 0));
    } else if (event.key === "Enter" && filtered[active]) {
      event.preventDefault();
      commit(filtered[active]);
    } else if (event.key === "Escape") {
      event.preventDefault();
      onOpenChange(false);
    }
  }

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-fg/40 px-4 pt-24 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      onClick={() => onOpenChange(false)}
    >
      <div
        className="mx-auto max-w-xl overflow-hidden rounded-md border border-border bg-bg shadow-overlay"
        onClick={(event) => event.stopPropagation()}
        onKeyDown={handleKey}
      >
        <div className="flex items-center gap-3 border-b border-border px-4 py-3">
          <Search aria-hidden className="size-4 text-muted" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search work, services, playbooks, widgets…"
            aria-label="Search"
            className="h-9 flex-1 bg-transparent text-sm focus:outline-none"
          />
          <kbd className="rounded border border-border bg-accent-soft px-1.5 py-0.5 text-[10px] text-muted">esc</kbd>
        </div>
        <div className="max-h-80 overflow-y-auto p-1">
          {filtered.length === 0 ? (
            <div className="grid gap-3 p-6 text-center text-sm text-muted">
              No matches. Try a different keyword.
            </div>
          ) : (
            <ul role="listbox">
              {filtered.map((entry, index) => (
                <li key={entry.id} role="option" aria-selected={active === index}>
                  <button
                    type="button"
                    onMouseEnter={() => setActive(index)}
                    onClick={() => commit(entry)}
                    className={cn(
                      "flex w-full items-center justify-between gap-3 rounded-md px-3 py-2 text-left text-sm",
                      active === index ? "bg-accent text-bg" : "hover:bg-accent-soft",
                    )}
                  >
                    <span className="flex flex-col">
                      <span className="font-medium">{entry.title}</span>
                      {entry.hint ? <span className={cn("text-xs", active === index ? "text-bg/80" : "text-muted")}>{entry.hint}</span> : null}
                    </span>
                    <span
                      className={cn(
                        "rounded-full px-2 py-0.5 text-[10px] uppercase tracking-wide",
                        active === index ? "bg-bg/20 text-bg" : "bg-accent-soft text-accent",
                      )}
                    >
                      {KIND_LABEL[entry.kind]}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
        {!query && (recent.length > 0 || (suggested && suggested.length > 0)) ? (
          <div className="border-t border-border bg-accent-soft/30 p-3">
            {recent.length > 0 ? (
              <div className="mb-2">
                <span className="text-[10px] uppercase tracking-wide text-muted">Recent</span>
                <ul className="mt-1 flex flex-wrap gap-1.5">
                  {recent.map((item) => (
                    <li key={item}>
                      <button
                        type="button"
                        onClick={() => setQuery(item)}
                        className="rounded-full border border-border bg-bg px-2.5 py-1 text-[11px] hover:bg-accent-soft"
                      >
                        {item}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
            {suggested && suggested.length > 0 ? (
              <div>
                <span className="text-[10px] uppercase tracking-wide text-muted">Try</span>
                <ul className="mt-1 flex flex-wrap gap-1.5">
                  {suggested.map((item) => (
                    <li key={item}>
                      <button
                        type="button"
                        onClick={() => setQuery(item)}
                        className="rounded-full border border-border bg-bg px-2.5 py-1 text-[11px] hover:bg-accent-soft"
                      >
                        {item}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}
