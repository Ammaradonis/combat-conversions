"use client";

// PLAN.md §9.16 — "Reset personalization" footer action. Clears session
// score, variant cookies, and the chat session id. Does NOT touch consent
// state — that lives in its own cookie banner flow.

import { Button, toast } from "@cc/ui";

const KEYS_TO_CLEAR = [
  "cc_session_score",
  "cc_niche",
  "cc_chat_session",
  "cc_offer_variant",
  "cc_homepage_variant",
];

export function ResetPersonalizationButton() {
  return (
    <Button
      variant="link"
      onClick={() => {
        if (typeof window === "undefined") return;
        for (const key of KEYS_TO_CLEAR) {
          window.localStorage.removeItem(key);
          window.sessionStorage.removeItem(key);
          document.cookie = `${key}=; path=/; max-age=0; SameSite=Lax`;
        }
        toast({ title: "Personalization reset.", description: "Anonymous scores and variant cookies cleared." });
      }}
    >
      Reset personalization
    </Button>
  );
}
