export type RenderedEmail = {
  subject: string;
  html: string;
  text: string;
};

export type EmailTemplateInput = Record<string, string | number | null | undefined>;

const calendarLink = "/book/founder/discovery-call";

export const BUILT_IN_EMAIL_TEMPLATES = {
  BookingConfirmation: (input: EmailTemplateInput): RenderedEmail =>
    email(
      `Your Combat Conversions audit call is confirmed for ${input.date ?? "your selected time"}`,
      `Your audit call is confirmed for ${input.date ?? "your selected time"}.`,
      `Your audit call is confirmed for ${input.date ?? "your selected time"}. Keep the confirmation link handy in case you need to reschedule.`,
    ),
  BookingReminder24h: (input: EmailTemplateInput): RenderedEmail =>
    email(
      "Your Combat Conversions audit call is tomorrow",
      `Your audit call is tomorrow at ${input.date ?? "the confirmed time"}.`,
      "Bring the current academy URL and the main trial-class goal you want the site to support.",
    ),
  BookingReminder1h: (input: EmailTemplateInput): RenderedEmail =>
    email(
      "Your Combat Conversions audit call starts in 1 hour",
      "Your audit call starts in 1 hour.",
      "The meeting link is in the original confirmation email.",
    ),
  BookingCancelled: (): RenderedEmail =>
    email("Your Combat Conversions audit call was cancelled", "Your audit call was cancelled.", `You can book another time at ${calendarLink}.`),
  BookingRescheduled: (input: EmailTemplateInput): RenderedEmail =>
    email("Your Combat Conversions audit call was rescheduled", `Your audit call moved to ${input.date ?? "the new time"}.`, "The latest calendar invite has the correct details."),
  AuditReady: (input: EmailTemplateInput): RenderedEmail =>
    email(
      `Your AI audit for ${input.url ?? "your academy site"} is ready`,
      `Your audit is ready. Score: ${input.scoreSummary ?? "review needed"}/100.`,
      `The biggest opportunity is ${input.topIssue ?? "tightening the trial-class path"}.`,
    ),
  LeadAutoresponder: (input: EmailTemplateInput): RenderedEmail =>
    email(
      "Got it — I can take a look at the academy site",
      `Thanks${input.name ? `, ${input.name}` : ""}. I received the request.`,
      `The fastest next step is an audit call: ${calendarLink}`,
    ),
  LeadFollowupDay3: (): RenderedEmail =>
    email("A quick martial arts website audit angle", "One useful audit angle: how quickly a mobile visitor can book a trial class.", `If useful, pick a time here: ${calendarLink}`),
  LeadFollowupDay7: (): RenderedEmail =>
    email("Where academy sites usually leak trials", "The common leak is scattered proof: schedule, offer, and reviews are too far apart on mobile.", `I can show this against your site on a call: ${calendarLink}`),
  LeadFollowupDay14: (): RenderedEmail =>
    email("Closing the loop", "I am closing the loop for now.", "If the site revamp becomes urgent, the audit call link still works."),
  HotLeadInternalAlert: (input: EmailTemplateInput): RenderedEmail =>
    email(
      `Hot lead: ${input.name ?? input.email ?? "academy owner"}`,
      `${input.name ?? input.email ?? "A lead"} crossed the hot threshold.`,
      `Score: ${input.score ?? "unknown"}. Reason: ${input.reason ?? "recent activity"}.`,
    ),
} as const;

export type BuiltInEmailTemplateName = keyof typeof BUILT_IN_EMAIL_TEMPLATES;

function email(subject: string, headline: string, body: string): RenderedEmail {
  return {
    subject,
    html: `<main style="font-family:Inter,Arial,sans-serif;line-height:1.6;color:#0e0e10"><h1 style="font-size:22px">${escapeHtml(headline)}</h1><p>${escapeHtml(body)}</p><p style="font-size:12px;color:#5a5a60">Combat Conversions</p></main>`,
    text: `${headline}\n\n${body}\n\nCombat Conversions`,
  };
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}
