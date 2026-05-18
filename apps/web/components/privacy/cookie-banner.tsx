"use client";

// PLAN.md §9.15 — Category-scoped cookie banner. Default cookieless on first
// load; analytics + recordings + chat-persistence + marketing categories are
// gated until the user opts in. Consent decisions are POST'd to
// /api/privacy/consent so they land in `consent_log`.

import * as React from "react";

import { Button, Switch } from "@cc/ui";
import { cn } from "@/lib/cn";

type Category =
  | "strictly-necessary"
  | "analytics"
  | "recordings"
  | "chat-persistence"
  | "marketing";

type Consent = Record<Category, boolean>;

const COOKIE = "cc_consent";

const DEFAULT_CONSENT: Consent = {
  "strictly-necessary": true,
  analytics: false,
  recordings: false,
  "chat-persistence": false,
  marketing: false,
};

const CATEGORY_COPY: Array<{ key: Category; title: string; body: string; locked?: boolean }> = [
  {
    key: "strictly-necessary",
    title: "Strictly necessary",
    body: "Theme, language, security tokens, anti-abuse. Always on.",
    locked: true,
  },
  {
    key: "analytics",
    title: "Analytics",
    body: "Aggregate page-view + funnel events. No personal identifiers.",
  },
  {
    key: "recordings",
    title: "Session recordings",
    body: "rrweb comparator recordings used to improve the interactive demo.",
  },
  {
    key: "chat-persistence",
    title: "Chat persistence",
    body: "Keep your conversation with Sensei across devices.",
  },
  {
    key: "marketing",
    title: "Marketing",
    body: "Personalised re-engagement (e.g., follow-up emails after an audit).",
  },
];

function readStored(): Consent | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie.split("; ").find((entry) => entry.startsWith(`${COOKIE}=`));
  if (!match) return null;
  try {
    return JSON.parse(decodeURIComponent(match.split("=")[1] ?? "")) as Consent;
  } catch {
    return null;
  }
}

function persist(consent: Consent) {
  if (typeof document === "undefined") return;
  const value = encodeURIComponent(JSON.stringify(consent));
  document.cookie = `${COOKIE}=${value}; path=/; max-age=${60 * 60 * 24 * 180}; Secure; SameSite=Lax`;
}

async function logConsent(consent: Consent) {
  try {
    await fetch("/api/privacy/consent", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ consent, policyVersion: "2026-05-18" }),
      keepalive: true,
    });
  } catch {
    // intentionally swallow — the cookie is the source of truth, the API is
    // for audit trail.
  }
}

export function CookieBanner() {
  const [consent, setConsent] = React.useState<Consent | null>(null);

  React.useEffect(() => {
    setConsent(readStored());
  }, []);

  if (consent !== null) return null;

  function commit(next: Consent) {
    persist(next);
    setConsent(next);
    void logConsent(next);
    window.dispatchEvent(new CustomEvent("cc:consent", { detail: next }));
  }

  return <Banner onCommit={commit} />;
}

function Banner({ onCommit }: { onCommit: (next: Consent) => void }) {
  const [draft, setDraft] = React.useState<Consent>(DEFAULT_CONSENT);
  const [open, setOpen] = React.useState(false);
  return (
    <aside
      role="dialog"
      aria-label="Cookie consent"
      className={cn(
        "fixed inset-x-3 bottom-3 z-40 max-w-3xl rounded-md border border-border bg-bg p-4 shadow-overlay md:mx-auto",
      )}
    >
      <div className="grid gap-3 md:grid-cols-[1fr_auto] md:items-start md:gap-6">
        <div>
          <h2 className="font-display text-base font-semibold">Cookies on Combat Conversions</h2>
          <p className="text-sm text-muted">
            Default cookieless. Pick what you'd like to turn on. Strictly necessary is always required.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-end gap-2">
          <Button variant="ghost" onClick={() => onCommit(DEFAULT_CONSENT)}>
            Reject non-essential
          </Button>
          <Button
            variant="outline"
            onClick={() => onCommit({ ...DEFAULT_CONSENT, analytics: true, "chat-persistence": true, recordings: true, marketing: true })}
          >
            Accept all
          </Button>
          <Button variant="link" onClick={() => setOpen((value) => !value)}>
            {open ? "Hide details" : "Customize"}
          </Button>
        </div>
      </div>
      {open ? (
        <div className="mt-3 grid gap-2 border-t border-border pt-3 text-sm">
          {CATEGORY_COPY.map((category) => (
            <label key={category.key} className="grid grid-cols-[1fr_auto] items-start gap-3">
              <div>
                <span className="font-medium">{category.title}</span>
                <p className="text-xs text-muted">{category.body}</p>
              </div>
              <Switch
                checked={category.locked ? true : draft[category.key]}
                disabled={category.locked}
                onCheckedChange={(value) => {
                  if (category.locked) return;
                  setDraft({ ...draft, [category.key]: value });
                }}
                aria-label={category.title}
              />
            </label>
          ))}
          <Button onClick={() => onCommit(draft)} className="justify-self-end">
            Save preferences
          </Button>
        </div>
      ) : null}
    </aside>
  );
}
