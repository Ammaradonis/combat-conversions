"use client";

// Makiwara Board (CIE-18). Non-modal bottom-corner pain-point widget.
// PLAN.md §7.14. Writes `pain_points` rows; optional email unlocks a tailored
// micro-audit snippet.

import * as React from "react";

import { Button, Textarea, toast } from "@cc/ui";
import { ChevronUp, X } from "lucide-react";

import { cn } from "@/lib/cn";

type Option = { key: string; label: string };

const OPTIONS: Option[] = [
  { key: "slow_load", label: "Slow mobile load" },
  { key: "no_online_booking", label: "No online booking" },
  { key: "schedule_hard", label: "Parents can't find schedule" },
  { key: "weak_trial", label: "Weak trial offer" },
  { key: "no_trust", label: "No trust signals" },
  { key: "poor_mobile", label: "Poor mobile layout" },
];

type WidgetState = "collapsed" | "expanded" | "thanks" | "email";

export function MakiwaraBoard({ pagePath, className }: { pagePath: string; className?: string }) {
  const [state, setState] = React.useState<WidgetState>("collapsed");
  const [chosen, setChosen] = React.useState<string | null>(null);
  const [free, setFree] = React.useState("");
  const [email, setEmail] = React.useState("");
  const sessionIdRef = React.useRef<string | null>(null);

  React.useEffect(() => {
    if (typeof window === "undefined") return;
    const existing = window.sessionStorage.getItem("cc-session");
    if (existing) {
      sessionIdRef.current = existing;
      return;
    }
    const id = crypto.randomUUID();
    window.sessionStorage.setItem("cc-session", id);
    sessionIdRef.current = id;
  }, []);

  async function submitPainPoint(optionKey: string) {
    setChosen(optionKey);
    try {
      await fetch("/api/pain-points", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          sessionId: sessionIdRef.current,
          optionKey,
          freeText: free || undefined,
          pagePath,
        }),
        keepalive: true,
      });
      toast({ title: "Thanks — noted.", description: "We'll share a tailored fix below if you drop your email." });
      setState("email");
    } catch {
      toast({ title: "Couldn't save that. Try again later.", intent: "destructive" });
    }
  }

  async function submitEmail() {
    if (!email || !chosen) {
      setState("thanks");
      return;
    }
    try {
      await fetch("/api/pain-points", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          sessionId: sessionIdRef.current,
          email,
          optionKey: chosen,
          pagePath,
          unlockMicroAudit: true,
        }),
        keepalive: true,
      });
      toast({ title: "Check your inbox.", description: "Your micro-audit lands in 2-3 minutes." });
    } catch {
      // swallow — pain-point already recorded
    }
    setState("thanks");
  }

  return (
    <aside
      aria-label="Pain-point feedback"
      className={cn(
        "fixed bottom-4 right-4 z-30 w-full max-w-sm rounded-xl border border-border bg-bg shadow-overlay",
        state === "collapsed" && "max-w-[260px]",
        className,
      )}
      data-state={state}
    >
      {state === "collapsed" ? (
        <button
          type="button"
          className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left text-sm"
          onClick={() => setState("expanded")}
        >
          <span className="font-medium">What hurts most about your site?</span>
          <ChevronUp className="size-4 text-muted" />
        </button>
      ) : null}
      {state === "expanded" ? (
        <div className="grid gap-3 p-4">
          <header className="flex items-start justify-between gap-3">
            <div>
              <h3 className="font-display text-base font-semibold">What hurts most?</h3>
              <p className="text-xs text-muted">Pick one. We aggregate weekly into content + offer-kit updates.</p>
            </div>
            <Button variant="ghost" size="icon" aria-label="Close" onClick={() => setState("collapsed")}>
              <X className="size-4" />
            </Button>
          </header>
          <ul className="grid grid-cols-2 gap-2">
            {OPTIONS.map((option) => (
              <li key={option.key}>
                <button
                  type="button"
                  className="w-full rounded-md border border-border bg-bg px-2.5 py-2 text-left text-xs transition hover:bg-accent-soft"
                  onClick={() => submitPainPoint(option.key)}
                >
                  {option.label}
                </button>
              </li>
            ))}
          </ul>
          <Textarea
            placeholder="Something else? (optional)"
            value={free}
            onChange={(event) => setFree(event.target.value)}
            rows={2}
            className="min-h-16 text-sm"
          />
          <Button
            variant="secondary"
            disabled={!free}
            onClick={() => free && submitPainPoint("other")}
            className="self-start"
          >
            Submit other
          </Button>
        </div>
      ) : null}
      {state === "email" ? (
        <div className="grid gap-3 p-4">
          <header className="flex items-start justify-between gap-3">
            <div>
              <h3 className="font-display text-base font-semibold">Want a tailored fix?</h3>
              <p className="text-xs text-muted">We'll send a 1-paragraph micro-audit aimed at that pain point.</p>
            </div>
            <Button variant="ghost" size="icon" aria-label="Close" onClick={() => setState("thanks")}>
              <X className="size-4" />
            </Button>
          </header>
          <input
            type="email"
            autoComplete="email"
            placeholder="you@academy.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="flex h-10 w-full rounded-md border border-border bg-bg px-3 text-sm"
          />
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setState("thanks")}>No thanks</Button>
            <Button onClick={submitEmail}>Send my fix</Button>
          </div>
        </div>
      ) : null}
      {state === "thanks" ? (
        <div className="grid gap-2 p-4">
          <p className="text-sm">Thanks for the signal.</p>
          <Button variant="link" onClick={() => setState("collapsed")} className="justify-start">
            Close
          </Button>
        </div>
      ) : null}
    </aside>
  );
}
