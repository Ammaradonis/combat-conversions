// PLAN.md §9.6 — Honeypot field. We require a hidden `<input name="company_url">`
// on every public form. Bots fill it; humans don't. We silently 200-ack
// honeypot submissions so the bot doesn't learn to bypass.

export const HONEYPOT_FIELD = "company_url";

export type HoneypotVerdict = { triggered: boolean };

export function inspectHoneypot(formOrBody: FormData | Record<string, unknown>): HoneypotVerdict {
  if (formOrBody instanceof FormData) {
    return { triggered: Boolean(formOrBody.get(HONEYPOT_FIELD)) };
  }
  const value = formOrBody[HONEYPOT_FIELD];
  return { triggered: typeof value === "string" && value.length > 0 };
}
