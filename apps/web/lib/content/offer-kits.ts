export type OfferKit = {
  slug: string;
  name: string;
  heroCopy: { eyebrow: string; headline: string; sub: string };
  ctaCopy: string;
  auditPromptFrame: string;
  emailFollowupTemplateId: string;
  crmTag: string;
  successMetric: string;
  status: "draft" | "active" | "paused" | "archived";
  audience: string;
};

export const OFFER_KITS: OfferKit[] = [
  {
    slug: "free-website-audit",
    name: "Free Website Audit",
    heroCopy: {
      eyebrow: "Free for martial arts academy owners",
      headline: "We'll audit your site and ship the fix list in 48 hours",
      sub: "Lighthouse + UX + conversion review by a real human, focused on the parts your beginners actually feel.",
    },
    ctaCopy: "Get my free audit",
    auditPromptFrame:
      "Frame the audit response around immediate conversion wins (mobile speed, trial-flow simplification, CTA visibility) rather than long-term redesign. Tone: peer-to-peer, not consultant-from-above.",
    emailFollowupTemplateId: "audit-default-followup-v3",
    crmTag: "offer:free-audit",
    successMetric: "audit_to_call_conversion",
    status: "active",
    audience: "Cold visitors — any academy owner",
  },
  {
    slug: "trial-class-booking-fix",
    name: "Trial Class Booking Fix",
    heroCopy: {
      eyebrow: "For academies losing trials at the booking page",
      headline: "Your trial-class booking is leaking. Let's fix it this week.",
      sub: "We'll audit your booking flow and ship a 2-tap mobile replacement using Combat Calendar, free for the first 30 days.",
    },
    ctaCopy: "Fix my booking flow",
    auditPromptFrame:
      "Frame the audit around the trial-class booking flow specifically: form field count, mobile friction, response time, confirmation reliability. Recommend Combat Calendar integration if their current flow is > 3 taps.",
    emailFollowupTemplateId: "booking-fix-followup-v2",
    crmTag: "offer:trial-booking-fix",
    successMetric: "booking_replacement_signups",
    status: "active",
    audience: "Visitors who triggered exit intent on existing booking form",
  },
  {
    slug: "speed-mobile-rescue",
    name: "Speed + Mobile Rescue",
    heroCopy: {
      eyebrow: "Mobile-first rescue",
      headline: "Your mobile LCP is killing your trial signups",
      sub: "We audit Core Web Vitals on your top 3 pages and ship the fixes — usually in under 2 weeks.",
    },
    ctaCopy: "Rescue my mobile site",
    auditPromptFrame:
      "Frame the audit around Core Web Vitals (LCP, INP, CLS), mobile image weight, and render-blocking JS. Quantify expected conversion lift from each fix using benchmark coefficients.",
    emailFollowupTemplateId: "speed-rescue-followup-v1",
    crmTag: "offer:speed-rescue",
    successMetric: "speed_audit_to_engagement",
    status: "active",
    audience: "Academies with LCP > 3s",
  },
  {
    slug: "before-after-revamp",
    name: "Before/After Revamp",
    heroCopy: {
      eyebrow: "Show, don't tell",
      headline: "We rebuild your site and put the old vs. new in a live comparator",
      sub: "Drag the divider yourself between your current site and the rebuild. No video, no GIF, no screenshot — both are real.",
    },
    ctaCopy: "See my before/after",
    auditPromptFrame:
      "Frame the audit as the first step of a revamp engagement. Be specific about what changes the live comparator will show: hero clarity, booking-flow simplification, trust signals.",
    emailFollowupTemplateId: "revamp-followup-v2",
    crmTag: "offer:revamp",
    successMetric: "revamp_proposal_acceptance",
    status: "active",
    audience: "Founders who already know their site is dated",
  },
  {
    slug: "local-seo-lift",
    name: "Local SEO Lift",
    heroCopy: {
      eyebrow: "Local search rankings",
      headline: "We'll get your academy on the map — literally",
      sub: "LocalBusiness schema, neighborhood-specific pages, and Google Business Profile optimization for your top 3 markets.",
    },
    ctaCopy: "Lift my local rankings",
    auditPromptFrame:
      "Frame the audit around local SEO signals: LocalBusiness JSON-LD, NAP consistency, Google Business Profile completeness, neighborhood-targeted page coverage.",
    emailFollowupTemplateId: "local-seo-followup-v1",
    crmTag: "offer:local-seo",
    successMetric: "local_pack_inclusion",
    status: "active",
    audience: "Academies not in the local 3-pack for their main niche",
  },
  {
    slug: "30-day-conversion-sprint",
    name: "30-Day Conversion Sprint",
    heroCopy: {
      eyebrow: "Aggressive 30-day program",
      headline: "Ship 3 high-impact conversion fixes in 30 days",
      sub: "We audit, prioritize, ship, and measure — three fixes, one month, measurable trial-signup lift.",
    },
    ctaCopy: "Start my 30-day sprint",
    auditPromptFrame:
      "Frame the audit as identifying the top 3 highest-leverage fixes shippable in 30 days. Each fix needs an expected lift estimate, an implementation cost estimate, and a measurement plan.",
    emailFollowupTemplateId: "sprint-followup-v1",
    crmTag: "offer:30-day-sprint",
    successMetric: "sprint_completion_rate",
    status: "active",
    audience: "Owners who want fast wins before a full revamp",
  },
];

export function getOfferKitBySlug(slug: string): OfferKit | undefined {
  return OFFER_KITS.find((k) => k.slug === slug);
}
