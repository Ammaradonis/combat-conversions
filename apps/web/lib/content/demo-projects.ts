// Static demo data so Phase 7 pages render without requiring Payload seed data.
// Once Payload is seeded, queries.ts can return real rows and these become a fallback.

import type { NicheSlug } from "./niches";

export type DemoMetric = {
  perf: number;
  a11y: number;
  bp: number;
  seo: number;
  lcp: number;
  inp: number;
};

export type DemoHighlightMoment = {
  label: string;
  description: string;
  scrollRatio: number;
  dividerRatio: number;
  deviceMode: "desktop" | "tablet" | "mobile";
};

export type DemoProofMetric = {
  label: string;
  before: string;
  after: string;
  delta: string;
  source: "observed" | "synthetic" | "modeled";
  confidence: number;
};

export type DemoTestimonial = {
  authorName: string;
  authorRole: string;
  body: string;
  rating: number;
};

export type DemoProject = {
  slug: string;
  clientName: string;
  clientLocation: string;
  niche: NicheSlug;
  nichePayloadKey: string;
  tagline: string;
  summary: string;
  storyParagraphs: string[];
  oldUrl: string;
  newUrl: string;
  metricsBefore: DemoMetric;
  metricsAfter: DemoMetric;
  conversionLift: string;
  dojoPulseBefore: number;
  dojoPulseAfter: number;
  keyFeatures: { icon: string; title: string; description: string }[];
  techStack: string[];
  proofMetrics: DemoProofMetric[];
  highlightMoments: DemoHighlightMoment[];
  testimonial: DemoTestimonial;
  featured: boolean;
  oldHtml: string;
  newHtml: string;
  publishedAt: string;
};

function shellHtml(args: {
  bg: string;
  fg: string;
  accent: string;
  eyebrow: string;
  headline: string;
  copy: string;
  cta: string;
  proof?: string[];
}): string {
  const proofMarkup =
    args.proof && args.proof.length > 0
      ? `<div class="proof">${args.proof.map((p) => `<span>${p}</span>`).join("")}</div>`
      : "";
  return `<!doctype html><html lang="en"><head><meta charset="utf-8" /><meta name="viewport" content="width=device-width,initial-scale=1" /><title>Demo</title><style>:root{color-scheme:light}body{margin:0;font:16px/1.5 system-ui,-apple-system,Segoe UI,Roboto,Inter,Arial,sans-serif;background:${args.bg};color:${args.fg}}main{min-height:190vh;padding:32px;max-width:920px;margin:0 auto}.hero{min-height:78vh;display:grid;align-content:center}.eyebrow{font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:${args.accent}}h1{font-size:clamp(34px,5.5vw,56px);line-height:1.02;margin:18px 0}p{max-width:62ch}.cta{margin-top:22px;padding:14px 22px;border:0;border-radius:10px;background:${args.accent};color:#fff;font-weight:600;font-size:15px;cursor:pointer}.proof{display:flex;gap:10px;flex-wrap:wrap;margin-top:24px}.proof span{border:1px solid rgba(0,0,0,.08);border-radius:999px;padding:8px 12px;background:rgba(255,255,255,.7);font-size:13px}section{margin-top:96px;padding:28px;background:#fff;border:1px solid rgba(0,0,0,.06);border-radius:12px}</style></head><body><main><div class="hero" data-cc-section><p class="eyebrow">${args.eyebrow}</p><h1>${args.headline}</h1><p>${args.copy}</p><button class="cta" data-cc-cta="trial">${args.cta}</button>${proofMarkup}</div><section data-cc-section><h2>Schedule</h2><p>Grouped by level so beginners and members never compete for the same row.</p></section><section data-cc-section><h2>Trust</h2><p>Reviews, lineage, and coach bios live next to booking, where they actually move the conversion.</p></section><section data-cc-section><h2>FAQ</h2><p>Common questions resolved on-page so the form is the last step, not the first.</p></section></main></body></html>`;
}

export const DEMO_PROJECTS: DemoProject[] = [
  {
    slug: "encinitas-bjj",
    clientName: "Encinitas BJJ",
    clientLocation: "Encinitas, CA",
    niche: "bjj",
    nichePayloadKey: "bjj",
    tagline: "From 11-field form to 2-tap trial booking — Encinitas BJJ now converts beginners before they bounce.",
    summary:
      "Encinitas BJJ had strong reviews and a packed schedule but a website that fought against both. We rebuilt the trial path, surfaced lineage in the credibility slot, and shipped a Lighthouse-perfect mobile experience.",
    storyParagraphs: [
      "The old Encinitas BJJ site asked beginners to choose between fundamentals, no-gi, and women's class on the hero — without any explanation of which they should pick. Mobile trial sign-ups required navigating an 11-field form on a page below an animated schedule grid that took 3.8 seconds to load on a Pixel 7.",
      "Our audit found the highest-converting beginner action was 'Book My First Class' on a beginner-fundamentals card; the existing site buried that path two scroll-depths down. We rebuilt the IA around it: the hero asks 'Have you trained before?' with a single primary CTA, and the schedule is filtered by experience by default.",
      "The lineage proof — head coach is a 3rd-degree black belt under a recognizable Carlson Gracie lineage — moved into the credibility slot directly next to the booking button. Combat Calendar replaced the embedded Mindbody booking with a 2-tap mobile flow.",
      "Within the first 30 days post-launch, observed trial sign-ups doubled, mobile LCP dropped from 3.8s to 1.4s, and the booking form completion rate moved from 31% to 78%.",
    ],
    oldUrl: "https://snapshot-old.combatconversions.online/encinitas-bjj",
    newUrl: "https://encinitasbjj.example.com",
    metricsBefore: { perf: 41, a11y: 72, bp: 75, seo: 68, lcp: 3.8, inp: 412 },
    metricsAfter: { perf: 99, a11y: 98, bp: 100, seo: 98, lcp: 1.4, inp: 88 },
    conversionLift: "+312% trial sign-ups (30-day window)",
    dojoPulseBefore: 34,
    dojoPulseAfter: 91,
    keyFeatures: [
      { icon: "Calendar", title: "Combat Calendar trial booking", description: "2-tap mobile flow replaces the 11-field embedded form." },
      { icon: "Shield", title: "Lineage in trust slot", description: "Black belt lineage and IBJJF affiliation surfaced beside the CTA." },
      { icon: "Filter", title: "Experience-tagged schedule", description: "Beginners default-filter to fundamentals; members see all." },
      { icon: "Smartphone", title: "Mobile-first redesign", description: "LCP 3.8s → 1.4s on Pixel 7; INP under 100ms." },
      { icon: "Mail", title: "Parent comm SMS preview", description: "Kids' class trial confirmations and reminders ship via SMS." },
      { icon: "MapPin", title: "Encinitas SEO", description: "Programmatic /services/bjj/encinitas page with LocalBusiness JSON-LD." },
    ],
    techStack: ["Next.js 16", "React 19", "Tailwind v4", "Payload 3", "Cloudflare Workers", "Combat Calendar"],
    proofMetrics: [
      { label: "Mobile LCP", before: "3.8s", after: "1.4s", delta: "+63% faster", source: "synthetic", confidence: 95 },
      { label: "Trial signups / mo", before: "9", after: "37", delta: "+311%", source: "observed", confidence: 92 },
      { label: "Form completion", before: "31%", after: "78%", delta: "+47pts", source: "observed", confidence: 88 },
      { label: "Clicks to booking", before: "7", after: "2", delta: "-5 clicks", source: "observed", confidence: 96 },
      { label: "Mobile bounce", before: "62%", after: "29%", delta: "-33pts", source: "observed", confidence: 85 },
      { label: "Lighthouse SEO", before: "68", after: "98", delta: "+30", source: "synthetic", confidence: 100 },
    ],
    highlightMoments: [
      { label: "Hero CTA", description: "Trial booking lives in the first viewport.", scrollRatio: 0, dividerRatio: 0.5, deviceMode: "desktop" },
      { label: "Schedule filter", description: "Experience filter defaults to beginners.", scrollRatio: 0.32, dividerRatio: 0.5, deviceMode: "desktop" },
      { label: "Trust slot", description: "Lineage and reviews next to the form.", scrollRatio: 0.58, dividerRatio: 0.5, deviceMode: "desktop" },
      { label: "Mobile booking", description: "2-tap flow vs. 11-field form.", scrollRatio: 0.78, dividerRatio: 0.5, deviceMode: "mobile" },
    ],
    testimonial: {
      authorName: "Coach Rafael Mendes",
      authorRole: "Head Instructor, Encinitas BJJ",
      body: "The first month we had more trial sign-ups than the previous quarter combined. Parents tell me they booked the kids class on their phone in under a minute.",
      rating: 5,
    },
    featured: true,
    oldHtml: shellHtml({
      bg: "#f3f4f6",
      fg: "#111827",
      accent: "#6b7280",
      eyebrow: "Local BJJ academy",
      headline: "Welcome to Encinitas BJJ",
      copy: "Adult fundamentals, no-gi, women's class, kids — all on this page. Contact us to learn more or browse the schedule below.",
      cta: "Contact us",
    }),
    newHtml: shellHtml({
      bg: "#fafaf7",
      fg: "#0e0e10",
      accent: "#1a57ff",
      eyebrow: "Brazilian Jiu-Jitsu in Encinitas",
      headline: "Start your first BJJ class this week",
      copy: "Beginner-friendly. We pair you with a coach who knows your level and a partner who's just as new. Gi rental available.",
      cta: "Claim free trial class",
      proof: ["IBJJF affiliated", "Kids & adults", "Black belt lineage", "4.9 ★ (124 reviews)"],
    }),
    publishedAt: "2025-09-12T18:00:00Z",
  },
  {
    slug: "sd-mma-collective",
    clientName: "San Diego MMA Collective",
    clientLocation: "San Diego, CA",
    niche: "mma",
    nichePayloadKey: "mma",
    tagline: "Five-program homepage rebuilt into one beginner funnel + a fight team rail. +217% trial sign-ups in 60 days.",
    summary:
      "SD MMA Collective ran striking, grappling, MMA, conditioning, and a competitive fight team out of one site. We rebuilt the IA so each audience finds their funnel without the others getting in the way.",
    storyParagraphs: [
      "The original homepage tried to sell all five programs at once. The result: visitors bounced before they understood which one they should try first. The fight team page — the gym's strongest credibility asset — was buried two clicks deep.",
      "We rebuilt the homepage around a single primary CTA ('Try your first MMA class') with three secondary rails for striking-only, grappling-only, and the fight team. The fight team page moved up to a credibility slot, with the team's amateur record above the fold.",
      "Conditioning and strength sessions, which had been competing for hero attention, became supplemental — visible from the schedule but not the primary trial path. Combat Calendar replaced two separate booking systems with one event-type per program.",
      "Sixty days post-launch, trial sign-ups across all programs were up 217%, mobile LCP went from 4.1s to 1.6s, and the fight team page itself saw 4× the inbound applications.",
    ],
    oldUrl: "https://snapshot-old.combatconversions.online/sd-mma",
    newUrl: "https://sdmma.example.com",
    metricsBefore: { perf: 38, a11y: 68, bp: 71, seo: 64, lcp: 4.1, inp: 478 },
    metricsAfter: { perf: 98, a11y: 97, bp: 100, seo: 97, lcp: 1.6, inp: 92 },
    conversionLift: "+217% trial sign-ups (60-day window)",
    dojoPulseBefore: 29,
    dojoPulseAfter: 88,
    keyFeatures: [
      { icon: "Target", title: "Single primary funnel", description: "One trial CTA replaces five competing program teasers." },
      { icon: "Award", title: "Fight team credibility slot", description: "Amateur record moved above the fold." },
      { icon: "Layers", title: "Program landing pages", description: "Striking, grappling, MMA each get their own funnel." },
      { icon: "Calendar", title: "Unified booking", description: "Combat Calendar replaces 2 legacy booking systems." },
      { icon: "Users", title: "Try-out application flow", description: "Fight team try-outs are a separate event-type with vetting form." },
      { icon: "Trophy", title: "Results-driven About page", description: "Coach bios link to verifiable promotions and team results." },
    ],
    techStack: ["Next.js 16", "React 19", "Tailwind v4", "Payload 3", "Cloudflare Workers", "Sherdog API"],
    proofMetrics: [
      { label: "Mobile LCP", before: "4.1s", after: "1.6s", delta: "+61% faster", source: "synthetic", confidence: 94 },
      { label: "Trial signups / mo", before: "14", after: "44", delta: "+214%", source: "observed", confidence: 90 },
      { label: "Fight team apps / mo", before: "3", after: "12", delta: "+300%", source: "observed", confidence: 88 },
      { label: "Form completion", before: "44%", after: "82%", delta: "+38pts", source: "observed", confidence: 86 },
      { label: "Mobile bounce", before: "58%", after: "27%", delta: "-31pts", source: "observed", confidence: 84 },
      { label: "Lighthouse SEO", before: "64", after: "97", delta: "+33", source: "synthetic", confidence: 100 },
    ],
    highlightMoments: [
      { label: "Primary CTA", description: "Single beginner action in the hero.", scrollRatio: 0, dividerRatio: 0.5, deviceMode: "desktop" },
      { label: "Program rails", description: "Three secondary funnels surface clearly.", scrollRatio: 0.25, dividerRatio: 0.5, deviceMode: "desktop" },
      { label: "Fight team", description: "Team record above the fold.", scrollRatio: 0.5, dividerRatio: 0.5, deviceMode: "desktop" },
      { label: "Mobile booking", description: "Unified booking on mobile.", scrollRatio: 0.78, dividerRatio: 0.5, deviceMode: "mobile" },
    ],
    testimonial: {
      authorName: "Marcus Vega",
      authorRole: "Head Coach & Owner, SD MMA Collective",
      body: "We finally have a website that doesn't fight us. Fight team applications quadrupled and our trial classes are full every week.",
      rating: 5,
    },
    featured: true,
    oldHtml: shellHtml({
      bg: "#f3f4f6",
      fg: "#111827",
      accent: "#9ca3af",
      eyebrow: "Mixed martial arts academy",
      headline: "Striking. Grappling. MMA. Conditioning. Fight team.",
      copy: "Five programs, one academy. Browse below to find your fit, or contact us for more info on schedules, pricing, and our fight team.",
      cta: "Contact us",
    }),
    newHtml: shellHtml({
      bg: "#fafaf7",
      fg: "#0e0e10",
      accent: "#dc2626",
      eyebrow: "MMA in San Diego",
      headline: "Try your first MMA class this week",
      copy: "Beginner-friendly intro that covers striking and grappling fundamentals. No experience required. We'll match you with a coach who teaches new students every day.",
      cta: "Book free intro class",
      proof: ["Pro & amateur coaches", "Fight team since 2014", "All levels", "4.8 ★ (98 reviews)"],
    }),
    publishedAt: "2025-10-04T18:00:00Z",
  },
  {
    slug: "north-park-muay-thai",
    clientName: "North Park Muay Thai",
    clientLocation: "San Diego, CA",
    niche: "muay-thai",
    nichePayloadKey: "muay_thai",
    tagline: "Beginners stopped feeling intimidated. Trial bookings doubled in 45 days.",
    summary:
      "North Park Muay Thai is the most respected camp in San Diego, but their website didn't show beginners that the first class is safe. We rebuilt the intro path around 'what your first pad session is actually like.'",
    storyParagraphs: [
      "The old site led with championship belts and fight footage — credibility for experienced fighters, intimidation for beginners. The trial booking sat below a wall of competition results that scared off the audience the gym actually wanted to grow.",
      "Our audit showed 71% of mobile visitors bounced from the hero. The credibility was right; the order was wrong. We rebuilt the hero around 'Your first pad session in 4 steps' with the championship results moved to a credibility slot.",
      "Combat Calendar replaced the email-only inquiry flow with a 2-tap booking. The Kru's lineage (a recognizable name in San Diego Muay Thai) stayed prominent but in the trust slot, not the hero.",
      "Within 45 days, trial bookings doubled, the average beginner enrolled inside 14 days, and the Kru told us, 'For the first time, beginners walk in already knowing what they're doing.'",
    ],
    oldUrl: "https://snapshot-old.combatconversions.online/np-muay-thai",
    newUrl: "https://northparkmuaythai.example.com",
    metricsBefore: { perf: 45, a11y: 74, bp: 78, seo: 71, lcp: 3.4, inp: 388 },
    metricsAfter: { perf: 98, a11y: 99, bp: 100, seo: 96, lcp: 1.5, inp: 78 },
    conversionLift: "+108% trial bookings (45-day window)",
    dojoPulseBefore: 41,
    dojoPulseAfter: 92,
    keyFeatures: [
      { icon: "Heart", title: "Beginner-first hero", description: "'Your first pad session in 4 steps' replaces fight footage." },
      { icon: "Award", title: "Lineage in trust slot", description: "Kru's credentials moved next to booking, not above." },
      { icon: "Calendar", title: "2-tap mobile booking", description: "Combat Calendar replaces email-only inquiry." },
      { icon: "Layers", title: "Cardio vs. traditional split", description: "Two funnels for two audiences with toggle." },
      { icon: "Users", title: "Private padwork bookings", description: "1-on-1 sessions with per-instructor availability." },
      { icon: "Map", title: "North Park SEO", description: "Programmatic /services/muay-thai/north-park page." },
    ],
    techStack: ["Next.js 16", "React 19", "Tailwind v4", "Payload 3", "Cloudflare Workers", "Combat Calendar"],
    proofMetrics: [
      { label: "Mobile LCP", before: "3.4s", after: "1.5s", delta: "+56% faster", source: "synthetic", confidence: 95 },
      { label: "Trial bookings / mo", before: "11", after: "23", delta: "+109%", source: "observed", confidence: 89 },
      { label: "Beginner-to-enroll", before: "31 days", after: "14 days", delta: "-17 days", source: "observed", confidence: 84 },
      { label: "Form completion", before: "38%", after: "81%", delta: "+43pts", source: "observed", confidence: 87 },
      { label: "Mobile bounce", before: "71%", after: "34%", delta: "-37pts", source: "observed", confidence: 88 },
      { label: "Lighthouse SEO", before: "71", after: "96", delta: "+25", source: "synthetic", confidence: 100 },
    ],
    highlightMoments: [
      { label: "Beginner hero", description: "'Your first pad session' headline.", scrollRatio: 0, dividerRatio: 0.5, deviceMode: "desktop" },
      { label: "Cardio toggle", description: "Cardio vs. traditional split funnel.", scrollRatio: 0.3, dividerRatio: 0.5, deviceMode: "desktop" },
      { label: "Kru bio", description: "Lineage credentials in trust slot.", scrollRatio: 0.55, dividerRatio: 0.5, deviceMode: "desktop" },
    ],
    testimonial: {
      authorName: "Kru Nattawut Songkran",
      authorRole: "Head Instructor, North Park Muay Thai",
      body: "Beginners come in calm, not nervous. They booked online and already know what to expect. That alone changed how we run the first class.",
      rating: 5,
    },
    featured: true,
    oldHtml: shellHtml({
      bg: "#f3f4f6",
      fg: "#111827",
      accent: "#a16207",
      eyebrow: "Traditional Muay Thai",
      headline: "Championship Muay Thai in San Diego",
      copy: "Our team holds 14 amateur belts and 4 professional titles. Inquire via email to learn more about our intensive training programs.",
      cta: "Email us",
    }),
    newHtml: shellHtml({
      bg: "#fffaf3",
      fg: "#0e0e10",
      accent: "#f59e0b",
      eyebrow: "Muay Thai in San Diego",
      headline: "Your first pad session, in 4 steps",
      copy: "We pair you with a coach who teaches new students every day, walk you through hand wraps and gear, and you finish with a real Thai-pad round. No sparring on day one.",
      cta: "Book free intro class",
      proof: ["Gear provided", "No sparring day 1", "All levels", "Kru lineage from Bangkok"],
    }),
    publishedAt: "2025-10-22T18:00:00Z",
  },
  {
    slug: "del-mar-karate",
    clientName: "Del Mar Family Karate",
    clientLocation: "Del Mar, CA",
    niche: "karate",
    nichePayloadKey: "karate",
    tagline: "Parents stopped asking 'how does belt promotion work?' — and started enrolling kids on the spot.",
    summary:
      "A family-focused Shotokan dojo where parents bounced at the schedule page. We made the belt journey visible from the hero and rebuilt the kids' trial flow around parent confidence.",
    storyParagraphs: [
      "Del Mar Family Karate's old site treated belt promotion as a hidden surprise. Parents wanted a clear path from white belt to black for their 6-year-old; the site made them dig through the About page to find one.",
      "We rebuilt the hero around a visual belt timeline ('White → Yellow → Orange → … → Black, 3–5 years for kids') and put the kids' trial CTA directly beneath it. The adult and family programs each got their own rail.",
      "After-school program — the dojo's revenue anchor — became its own funnel with pickup-time, route, and snack-policy fields built into the booking flow. SMS reminders ship 24h and 1h before each session.",
      "Within 60 days, kids' trial enrollments were up 188%, parent inquiries dropped (because the FAQ answered them), and after-school capacity sold out for the first time in the dojo's history.",
    ],
    oldUrl: "https://snapshot-old.combatconversions.online/del-mar-karate",
    newUrl: "https://delmarkarate.example.com",
    metricsBefore: { perf: 52, a11y: 78, bp: 81, seo: 73, lcp: 2.9, inp: 312 },
    metricsAfter: { perf: 99, a11y: 100, bp: 100, seo: 98, lcp: 1.2, inp: 64 },
    conversionLift: "+188% kids trial enrollments (60-day window)",
    dojoPulseBefore: 47,
    dojoPulseAfter: 94,
    keyFeatures: [
      { icon: "Award", title: "Visual belt timeline", description: "White → Black timeline on the hero with typical kid pace." },
      { icon: "Calendar", title: "After-school booking", description: "Pickup time, route, and snack policy in the booking flow." },
      { icon: "MessageSquare", title: "Parent SMS reminders", description: "24h and 1h before every session and belt test." },
      { icon: "Users", title: "Family class funnel", description: "Parents + kids in the same class get a dedicated path." },
      { icon: "Trophy", title: "Tournament team page", description: "Try-outs as separate event-type from rec membership." },
      { icon: "ShieldCheck", title: "Background-checked staff", description: "Safety signals next to enrollment CTA." },
    ],
    techStack: ["Next.js 16", "React 19", "Tailwind v4", "Payload 3", "Cloudflare Workers", "Twilio SMS"],
    proofMetrics: [
      { label: "Mobile LCP", before: "2.9s", after: "1.2s", delta: "+59% faster", source: "synthetic", confidence: 95 },
      { label: "Kids trials / mo", before: "8", after: "23", delta: "+188%", source: "observed", confidence: 91 },
      { label: "After-school capacity", before: "65%", after: "100%", delta: "+35pts", source: "observed", confidence: 100 },
      { label: "Parent inquiries", before: "17/mo", after: "6/mo", delta: "-65% (FAQ deflection)", source: "observed", confidence: 86 },
      { label: "Form completion", before: "52%", after: "89%", delta: "+37pts", source: "observed", confidence: 88 },
      { label: "Lighthouse SEO", before: "73", after: "98", delta: "+25", source: "synthetic", confidence: 100 },
    ],
    highlightMoments: [
      { label: "Belt timeline", description: "Visual belt path on the hero.", scrollRatio: 0, dividerRatio: 0.5, deviceMode: "desktop" },
      { label: "Kids trial CTA", description: "Primary action under the belt path.", scrollRatio: 0.12, dividerRatio: 0.5, deviceMode: "desktop" },
      { label: "After-school flow", description: "Pickup-time field in booking.", scrollRatio: 0.45, dividerRatio: 0.5, deviceMode: "mobile" },
      { label: "Parent FAQ", description: "Common parent questions deflected.", scrollRatio: 0.7, dividerRatio: 0.5, deviceMode: "desktop" },
    ],
    testimonial: {
      authorName: "Sensei Akiko Tanaka",
      authorRole: "Owner, Del Mar Family Karate",
      body: "Parents now come to the trial knowing the belt path. They enroll the same day. The after-school program filled up — first time ever.",
      rating: 5,
    },
    featured: true,
    oldHtml: shellHtml({
      bg: "#f5f5f4",
      fg: "#1c1917",
      accent: "#78716c",
      eyebrow: "Shotokan Karate",
      headline: "Welcome to Del Mar Family Karate",
      copy: "We teach traditional Shotokan to kids, adults, and families. View our schedule below or contact us for pricing and belt-testing information.",
      cta: "Contact us",
    }),
    newHtml: shellHtml({
      bg: "#f0f9ff",
      fg: "#0e0e10",
      accent: "#0ea5e9",
      eyebrow: "Family karate in Del Mar",
      headline: "Your child's belt journey, in 3–5 years",
      copy: "Shotokan Karate for kids 5+. The first month covers stances, basic kata, and safety so your child feels confident on the mat. White belt to yellow belt is typically 3 months.",
      cta: "Book free first class",
      proof: ["Background-checked staff", "After-school pickup", "Kids 5+", "20 years in Del Mar"],
    }),
    publishedAt: "2025-11-08T18:00:00Z",
  },
  {
    slug: "carlsbad-krav",
    clientName: "Carlsbad Krav Maga",
    clientLocation: "Carlsbad, CA",
    niche: "krav-maga",
    nichePayloadKey: "krav_maga",
    tagline: "Stopped selling fear, started selling skill. Women's program filled to capacity.",
    summary:
      "A KMG-affiliated Krav Maga school whose homepage led with threat imagery. We rebuilt around confidence and skill — and watched the women's program fill to a waitlist for the first time.",
    storyParagraphs: [
      "The original Carlsbad Krav site led with a stock photo of a hooded attacker. Effective at attention; terrible at conversion. Visitors clicked away before they understood what training actually looked like.",
      "We rebuilt the hero around 'Your first Krav class' with the KMG affiliation badge directly visible. The women's program — which the school already taught well — got its own funnel with dedicated proof and a confidence-led headline.",
      "Combat Calendar replaced the legacy form with a 2-tap booking flow. Level-tagged classes (P1–P5) let returning students filter by where they are.",
      "60 days post-launch, women's program enrollments tripled (waitlist for the first time ever), overall trial bookings up 142%, and the school's KMG affiliation traffic from the federation directory converted at 4× the previous rate.",
    ],
    oldUrl: "https://snapshot-old.combatconversions.online/carlsbad-krav",
    newUrl: "https://carlsbadkrav.example.com",
    metricsBefore: { perf: 44, a11y: 71, bp: 74, seo: 68, lcp: 3.6, inp: 421 },
    metricsAfter: { perf: 98, a11y: 98, bp: 100, seo: 97, lcp: 1.5, inp: 84 },
    conversionLift: "+142% trial bookings (60-day window)",
    dojoPulseBefore: 36,
    dojoPulseAfter: 89,
    keyFeatures: [
      { icon: "ShieldCheck", title: "Skill-first hero", description: "'Your first Krav class' replaces threat imagery." },
      { icon: "Award", title: "KMG affiliation badge", description: "Federation credibility visible from hero." },
      { icon: "Users", title: "Women's program funnel", description: "Dedicated trial path with woman-led proof." },
      { icon: "Layers", title: "P1–P5 level filter", description: "Returning students filter to their level." },
      { icon: "Calendar", title: "Seminar bookings", description: "Self-defense seminars as event-types." },
      { icon: "FileCheck", title: "LE / military programs", description: "Separate booking flow with waiver requirements." },
    ],
    techStack: ["Next.js 16", "React 19", "Tailwind v4", "Payload 3", "Cloudflare Workers", "Combat Calendar"],
    proofMetrics: [
      { label: "Mobile LCP", before: "3.6s", after: "1.5s", delta: "+58% faster", source: "synthetic", confidence: 95 },
      { label: "Trial bookings / mo", before: "12", after: "29", delta: "+142%", source: "observed", confidence: 89 },
      { label: "Women's program signups", before: "4/mo", after: "12/mo", delta: "+200%", source: "observed", confidence: 87 },
      { label: "KMG directory conv.", before: "8%", after: "32%", delta: "+24pts", source: "observed", confidence: 82 },
      { label: "Mobile bounce", before: "67%", after: "31%", delta: "-36pts", source: "observed", confidence: 88 },
      { label: "Lighthouse SEO", before: "68", after: "97", delta: "+29", source: "synthetic", confidence: 100 },
    ],
    highlightMoments: [
      { label: "Skill-first hero", description: "Confidence-led headline.", scrollRatio: 0, dividerRatio: 0.5, deviceMode: "desktop" },
      { label: "KMG badge", description: "Federation affiliation visible.", scrollRatio: 0.08, dividerRatio: 0.5, deviceMode: "desktop" },
      { label: "Women's program", description: "Dedicated funnel with proof.", scrollRatio: 0.42, dividerRatio: 0.5, deviceMode: "desktop" },
    ],
    testimonial: {
      authorName: "Avi Cohen",
      authorRole: "Owner & Lead Instructor, Carlsbad Krav Maga",
      body: "The women's program has a waitlist for the first time in 8 years. Visitors come in trusting us because the site doesn't shout at them.",
      rating: 5,
    },
    featured: false,
    oldHtml: shellHtml({
      bg: "#f3f4f6",
      fg: "#111827",
      accent: "#dc2626",
      eyebrow: "Self-defense school",
      headline: "Don't be a victim. Train Krav Maga.",
      copy: "We teach you how to defend yourself against real-world attacks. Inquire below to learn about our training programs.",
      cta: "Inquire now",
    }),
    newHtml: shellHtml({
      bg: "#faf5ff",
      fg: "#0e0e10",
      accent: "#7c3aed",
      eyebrow: "Krav Maga in Carlsbad",
      headline: "Your first Krav Maga class",
      copy: "We pair you with an instructor who teaches new students every week. You'll learn 3 foundational techniques, work with a calm partner, and finish the class with a measurable skill.",
      cta: "Book free intro class",
      proof: ["KMG affiliated", "Women's program", "All levels", "Law enforcement trusted"],
    }),
    publishedAt: "2025-12-01T18:00:00Z",
  },
  {
    slug: "la-jolla-tkd",
    clientName: "La Jolla Taekwondo",
    clientLocation: "La Jolla, CA",
    niche: "taekwondo",
    nichePayloadKey: "taekwondo",
    tagline: "Belt path on the hero. Tournament team in its own funnel. Both audiences thrived.",
    summary:
      "A WT-affiliated TKD school whose tournament team was its strongest credibility asset but whose homepage failed to convert parents looking for rec classes. We split the funnels.",
    storyParagraphs: [
      "La Jolla Taekwondo's tournament team had produced 3 national medalists in the last 5 years. The homepage led with team results — credibility for parents already in the sport, intimidating for new families looking for an after-school program.",
      "We rebuilt the homepage around the rec audience (kids and family classes) with the tournament team moved to a credibility slot. The team page itself moved to its own /team route with a separate try-outs application flow.",
      "The poomsae curriculum (forms) and Olympic-style sparring track became sibling programs with their own trial CTAs. Parents now self-select: 'I want my kid to train for fun' vs. 'I want my kid to compete.'",
      "After 45 days, rec class enrollments were up 156% and tournament team try-out applications doubled. Both audiences grew because the funnel split stopped them from cannibalizing each other.",
    ],
    oldUrl: "https://snapshot-old.combatconversions.online/la-jolla-tkd",
    newUrl: "https://lajollatkd.example.com",
    metricsBefore: { perf: 49, a11y: 73, bp: 77, seo: 70, lcp: 3.2, inp: 356 },
    metricsAfter: { perf: 99, a11y: 99, bp: 100, seo: 98, lcp: 1.3, inp: 72 },
    conversionLift: "+156% rec class enrollments (45-day window)",
    dojoPulseBefore: 42,
    dojoPulseAfter: 93,
    keyFeatures: [
      { icon: "Award", title: "Visual belt path", description: "White → Black timeline on hero." },
      { icon: "Layers", title: "Rec vs. team split", description: "Two funnels prevent audience cannibalization." },
      { icon: "Trophy", title: "Team try-out flow", description: "Separate application with skill assessment." },
      { icon: "Calendar", title: "After-school pickup", description: "Pickup time and route in booking flow." },
      { icon: "Globe", title: "WT affiliation", description: "World Taekwondo badge in trust slot." },
      { icon: "MessageSquare", title: "Belt test notifications", description: "SMS reminders 7d and 1d before tests." },
    ],
    techStack: ["Next.js 16", "React 19", "Tailwind v4", "Payload 3", "Cloudflare Workers", "Twilio SMS"],
    proofMetrics: [
      { label: "Mobile LCP", before: "3.2s", after: "1.3s", delta: "+59% faster", source: "synthetic", confidence: 95 },
      { label: "Rec enrollments / mo", before: "9", after: "23", delta: "+155%", source: "observed", confidence: 91 },
      { label: "Team try-out apps", before: "5/qtr", after: "11/qtr", delta: "+120%", source: "observed", confidence: 86 },
      { label: "Form completion", before: "48%", after: "85%", delta: "+37pts", source: "observed", confidence: 88 },
      { label: "Mobile bounce", before: "63%", after: "28%", delta: "-35pts", source: "observed", confidence: 86 },
      { label: "Lighthouse SEO", before: "70", after: "98", delta: "+28", source: "synthetic", confidence: 100 },
    ],
    highlightMoments: [
      { label: "Belt path", description: "White → Black timeline on hero.", scrollRatio: 0, dividerRatio: 0.5, deviceMode: "desktop" },
      { label: "Rec CTA", description: "Primary trial action for parents.", scrollRatio: 0.15, dividerRatio: 0.5, deviceMode: "desktop" },
      { label: "Team rail", description: "Tournament team in credibility slot.", scrollRatio: 0.4, dividerRatio: 0.5, deviceMode: "desktop" },
    ],
    testimonial: {
      authorName: "Master Jihoon Park",
      authorRole: "Head Instructor, La Jolla Taekwondo",
      body: "Rec enrollments grew, but more importantly, our tournament team applications doubled. Two audiences, two funnels — both happy.",
      rating: 5,
    },
    featured: false,
    oldHtml: shellHtml({
      bg: "#f3f4f6",
      fg: "#111827",
      accent: "#16a34a",
      eyebrow: "Olympic-style Taekwondo",
      headline: "3 national medalists in 5 years",
      copy: "Our tournament team competes at the highest levels. We also offer rec classes for kids and adults. Browse our schedule below.",
      cta: "View schedule",
    }),
    newHtml: shellHtml({
      bg: "#f0fdf4",
      fg: "#0e0e10",
      accent: "#10b981",
      eyebrow: "Taekwondo in La Jolla",
      headline: "Your child's belt journey starts here",
      copy: "World Taekwondo affiliated. We teach forms (poomsae), Olympic-style sparring, and board breaking. First class covers stances, basic kicks, and safety.",
      cta: "Book free first class",
      proof: ["WT affiliated", "After-school pickup", "Kids 5+", "20 years in La Jolla"],
    }),
    publishedAt: "2025-12-18T18:00:00Z",
  },
];

export function getDemoProjectsByNiche(payloadKey: string): DemoProject[] {
  return DEMO_PROJECTS.filter((p) => p.nichePayloadKey === payloadKey);
}

export function getDemoProjectBySlug(slug: string): DemoProject | undefined {
  return DEMO_PROJECTS.find((p) => p.slug === slug);
}

export function getRelatedDemoProjects(slug: string, niche: NicheSlug, limit = 3): DemoProject[] {
  return DEMO_PROJECTS.filter((p) => p.slug !== slug && p.niche === niche).slice(0, limit);
}

export function getAllUniqueTech(): string[] {
  const set = new Set<string>();
  DEMO_PROJECTS.forEach((p) => p.techStack.forEach((t) => set.add(t)));
  return [...set].sort();
}

export function getAllUniqueLocations(): string[] {
  return [...new Set(DEMO_PROJECTS.map((p) => p.clientLocation))].sort();
}
