"use client";

// PLAN.md §9.10 — PWA install prompt. The prompt is gated by a heuristic
// (≥ 2 visits OR ≥ 90 s on a case study OR booking confirmed) and surfaced as
// a discreet header button rather than a popup.

import * as React from "react";

import { Button } from "@cc/ui";

const VISITS_KEY = "cc_visit_count";
const DWELL_KEY = "cc_case_study_dwell";
const BOOKING_KEY = "cc_booking_confirmed";

type DeferredPrompt = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> };

function readVisits(): number {
  if (typeof window === "undefined") return 0;
  return Number(window.localStorage.getItem(VISITS_KEY) ?? "0");
}

function bumpVisits() {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(VISITS_KEY, String(readVisits() + 1));
}

function readDwell(): number {
  if (typeof window === "undefined") return 0;
  return Number(window.localStorage.getItem(DWELL_KEY) ?? "0");
}

function shouldShow(): boolean {
  const visits = readVisits();
  const dwell = readDwell();
  const booking = typeof window !== "undefined" && window.localStorage.getItem(BOOKING_KEY) === "1";
  return visits >= 2 || dwell >= 90_000 || booking;
}

export function InstallPrompt() {
  const [deferred, setDeferred] = React.useState<DeferredPrompt | null>(null);
  const [eligible, setEligible] = React.useState(false);

  React.useEffect(() => {
    bumpVisits();
    setEligible(shouldShow());
    function onPrompt(event: Event) {
      event.preventDefault();
      setDeferred(event as DeferredPrompt);
    }
    window.addEventListener("beforeinstallprompt", onPrompt);
    return () => window.removeEventListener("beforeinstallprompt", onPrompt);
  }, []);

  if (!eligible || !deferred) return null;

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={async () => {
        await deferred.prompt();
        await deferred.userChoice;
        setDeferred(null);
      }}
    >
      Install app
    </Button>
  );
}

export function recordCaseStudyDwell(ms: number) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(DWELL_KEY, String(readDwell() + ms));
}

export function markBookingConfirmed() {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(BOOKING_KEY, "1");
}
