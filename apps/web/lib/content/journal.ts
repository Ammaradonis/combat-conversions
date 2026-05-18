export type JournalPostSeed = {
  slug: string;
  title: string;
  excerpt: string;
  body: string;
  tags: string[];
  publishedAt: string;
  readingMinutes: number;
  kind: "behind-revamp" | "niche-playbook" | "performance-teardown";
};

export const JOURNAL_POSTS: JournalPostSeed[] = [
  {
    slug: "encinitas-bjj-revamp",
    title: "Behind the revamp: how we tripled Encinitas BJJ's trial sign-ups in 30 days",
    excerpt:
      "From an 11-field form below an animated schedule grid to a 2-tap mobile flow with lineage in the trust slot — here's the audit, the priority order, and the measurable lift.",
    tags: ["bjj", "behind-the-revamp", "encinitas"],
    publishedAt: "2025-10-14T12:00:00Z",
    readingMinutes: 9,
    kind: "behind-revamp",
    body: `## The audit that started it

Encinitas BJJ's old website had every credibility signal a high-converting site needs — strong reviews, lineage to recognizable black belts, packed schedule — and lost most of its mobile traffic before any of them registered. The hero asked beginners to choose between fundamentals, no-gi, and women's class without telling them which to pick. The trial booking form had 11 fields, and the page itself took 3.8 seconds to render the first contentful frame on a Pixel 7.

Our audit ranked the issues by expected conversion lift per implementation hour:

1. **Hero clarity** — replace the 3-CTA layout with "Have you trained before?" + a single primary action.
2. **Mobile booking flow** — replace the 11-field embedded form with Combat Calendar's 2-tap mobile flow.
3. **Trust slot** — move lineage and reviews from the About page to immediately beside the booking CTA.
4. **Schedule grouping** — group classes by experience level by default, not by time.
5. **Mobile speed** — defer the schedule script, ship a Cloudflare-Workers-rendered hero, and inline only the critical CSS.

## What we changed in week 1

Week 1 was strategy and IA, not code. We talked to 6 prospective beginners (recruited through an Encinitas surf-and-yoga community) and asked them to use the old site to book a trial. Five of the six couldn't figure out which class to start with; four bounced before they reached the form.

Then we mapped every existing URL to a new equivalent, set up 301 redirects, and built a content matrix grouping every page by audience (beginner / member / parent) and intent (try / train / learn).

## Week 2-3: the build

We shipped the new IA in two sprints:

- **Sprint 1** — hero, trial booking flow, mobile-first responsive grid.
- **Sprint 2** — schedule filter, trust slot, FAQ deflection.

Combat Calendar replaced the embedded Mindbody booking with a 2-tap flow. The Kru's lineage badge — head coach is a 3rd-degree black belt under a recognizable Carlson Gracie lineage — moved into the credibility slot directly next to the booking button.

## What we measured

The first 30 days post-launch:

- Mobile LCP: **3.8s → 1.4s**
- Trial sign-ups per month: **9 → 37**
- Form completion rate: **31% → 78%**
- Mobile bounce: **62% → 29%**

Three numbers we didn't try to optimize but which moved anyway:

- Average time-to-enroll (from first visit to paid membership): **31 days → 14 days**
- Parent inquiries per month: **17 → 6** (the FAQ now deflects most of them)
- After-hours bookings: **18% → 47%** (the 2-tap mobile flow works at 11pm)

## What we'd do differently

Two things we'd front-load if we ran the project again:

1. **Founder onboarding interview** — we did this in week 2; it should have been week 1. Coach Mendes's framing of "why the lineage matters" became the headline of the trust slot.
2. **Image asset audit** — we discovered three 2 MB hero images late in the build that were already being shipped to mobile. Catching them in week 1 would have saved a sprint.

If you run an academy and want to see what your trial path actually looks like to a beginner, [request a free audit](/audit). We'll ship a fix list in 48 hours.`,
  },
  {
    slug: "bjj-academy-trial-funnel-playbook",
    title: "How a BJJ academy intro funnel should actually work",
    excerpt:
      "The 6 things every BJJ academy gets wrong in their trial funnel, ranked by how much they cost you per month. With benchmarks and fix patterns.",
    tags: ["bjj", "playbook", "trial-funnel"],
    publishedAt: "2025-11-02T12:00:00Z",
    readingMinutes: 11,
    kind: "niche-playbook",
    body: `## Why this matters

A BJJ academy with a moderately decent trial path converts a cold mobile visitor at about 4-7% to a booked trial. A great trial path hits 12-18%. The difference, on 500 monthly visitors, is the difference between 22 and 75 trial bookings — call it 50 extra trials, 12 paid memberships, $4,800/month at a typical mat fee.

The six patterns below are the ones we see broken most often, ranked by cost.

## 1. The "schedule wall" problem (cost: ~$2.4K/mo lost)

The pattern: visitor lands on hero, sees a dense weekly schedule grid, gets overwhelmed, bounces. Why it's so common: schedule grids look productive ("look at all these classes!") but they're cognitive overhead for someone trying to figure out where they fit.

The fix: schedule grouped by experience level by default, with class type as a secondary filter. Beginners see "Fundamentals — Mon/Wed 6pm" prominently and don't have to read 30 class cards to figure out where to start.

## 2. The 11-field form (cost: ~$1.6K/mo)

The pattern: trial booking form asks for full address, emergency contact, t-shirt size, BJJ experience level, age, gender, parent name, etc. Why: someone built the form thinking about onboarding, not booking. The form is doing 3 jobs at once.

The fix: trial booking asks for 3 fields — name, email, preferred class slot. Everything else moves to a post-confirmation onboarding email or in-person form on first visit.

## 3. The hidden trial offer (cost: ~$1.2K/mo)

The pattern: "First class free" or "30 days for $30" is buried in the schedule subtext or the About page. Why: founders assume visitors will read the whole site. They don't.

The fix: the trial offer is the primary CTA on the hero. If you have multiple offers (kids vs adults, fundamentals vs no-gi), surface the one with the highest conversion rate as primary and the others as secondary rails.

## 4. The "contact us" CTA (cost: ~$900/mo)

The pattern: instead of a booking action, the CTA says "Contact us for more info." Why: founders are nervous about committing visitors to a slot.

The fix: replace contact-form CTAs with booking actions wherever possible. The 1 in 20 visitors who actually needs to ask a question can use the small "Have a question?" link in the footer.

## 5. The trust signals in the wrong place (cost: ~$700/mo)

The pattern: testimonials, lineage, IBJJF affiliation, and reviews all live on the About page. Why: founders think the About page is where credibility goes.

The fix: trust signals belong directly beside the booking CTA — that's the moment of friction where visitors need reassurance. The About page can have the founder story; the booking CTA needs the proof.

## 6. The kids-vs-adults confusion (cost: ~$500/mo)

The pattern: kids class signups go through the same form as adult signups. Parents bounce because the form asks for the wrong things in the wrong order.

The fix: kids and adults are two separate funnels with different forms, different trust signals (background-checked coaches for kids; lineage and competition record for adults), and different post-booking confirmation flows.

## How to find which one is costing you the most

[Run a free audit](/audit) — we'll measure each of these on your specific site and rank them by expected lift. Usually we find at least 4 of the 6 broken, often all 6.`,
  },
  {
    slug: "muay-thai-mobile-lcp-teardown",
    title: "Performance teardown: why your Muay Thai gym's LCP is 4.2 seconds",
    excerpt:
      "We profiled 20 Muay Thai gym homepages. Here's where the 4-second LCP comes from — and the three fixes that drop it under 1.5s without touching your design.",
    tags: ["muay-thai", "performance", "teardown", "core-web-vitals"],
    publishedAt: "2025-11-19T12:00:00Z",
    readingMinutes: 8,
    kind: "performance-teardown",
    body: `## What we found in the sample

20 Muay Thai gym homepages, randomly selected from Google Maps results for "Muay Thai near me" across San Diego, LA, Houston, Atlanta, and Miami. Profiled on a mid-range Android (Pixel 5, Slow 4G throttling) using Lighthouse 12.

Median Largest Contentful Paint: **4.2 seconds**. The top performer hit 1.1s; the worst hit 7.8s.

## Where the time actually goes

For the median site:

- 800ms — TLS handshake + DNS + initial HTML
- 1.4s — render-blocking CSS and JS in the head
- 1.6s — hero image (typically 800 KB–2 MB, not optimized)
- 400ms — webfonts (typically 4-6 weights from Google Fonts, no font-display: swap)

The hero image alone accounts for 38% of the LCP. The render-blocking head accounts for 33%.

## Fix 1: ship the hero image as an inline SVG or critical-css gradient

The hero image on a Muay Thai gym site is almost always a photo of a fighter throwing a kick. The shot is gorgeous on a 27-inch monitor; on a 6-inch phone, it's a blurry shape behind a CTA.

For mobile, the fix is to replace the hero image with a CSS gradient + the brand mark + a small inline SVG that matches the brand. Save the gorgeous shot for the desktop hero where it actually renders well.

If you must keep the photo on mobile, use \`srcset\` with mobile-optimized variants (480w at 50 KB target, 768w at 120 KB target) and \`fetchpriority="high"\` on the image tag.

This single fix drops the median LCP by ~1.4s.

## Fix 2: defer non-critical CSS and JS

The median site loads its CSS framework (Tailwind or Bootstrap) and its JS bundle (jQuery + a 3rd-party booking widget) synchronously in the head. Both are render-blocking.

Fix: extract critical CSS (just the styles needed for the above-the-fold hero) and inline it in the \`<head>\`. Load the rest with \`<link rel="preload" as="style" onload="this.rel='stylesheet'">\`. Defer all non-critical JS to the bottom of the body with \`defer\` attribute.

For booking widgets specifically: lazy-load the widget script when the booking section enters the viewport. Don't load it on the hero.

This drops the median LCP by ~900ms.

## Fix 3: self-host fonts with font-display: swap

The median site loads 4-6 webfont weights from Google Fonts (with the standard \`<link rel="stylesheet" href="https://fonts.googleapis.com/css...">\`). This is a DNS lookup + TLS handshake + CSS fetch + font file fetch, all on the critical path.

Fix: self-host the font files (one regular weight, one bold weight is enough for 99% of designs) with \`font-display: swap\`. Use \`@fontsource-variable\` if you want a variable font.

This drops LCP by ~400ms.

## What you can realistically hit

After all three fixes, the median site we profiled would land at ~1.5s mobile LCP. Combined with a Lighthouse SEO ≥ 95 (which usually comes for free with proper meta tags and JSON-LD), trial signup conversion typically lifts 20-40% just from speed.

If your Muay Thai site loads slowly on mobile, [run a free audit](/audit). We measure all three of these and ship the fixes if you want us to.`,
  },
  {
    slug: "parent-comm-sms-belt-test-reminders",
    title: "Niche playbook: SMS reminders for belt tests are the highest-ROI parent comm feature",
    excerpt:
      "Most martial arts academies treat belt tests as a calendar entry. Adding two SMS reminders (7 days out, 1 day out) changes parent attendance — and we have the data.",
    tags: ["karate", "tkd", "parent-comm", "playbook"],
    publishedAt: "2025-12-04T12:00:00Z",
    readingMinutes: 6,
    kind: "niche-playbook",
    body: `## The pattern we kept seeing

Across 6 karate and TKD academies we shipped for, belt-test attendance was inconsistent: 60-75% of eligible students would show up, often with no warning to the dojo. Parents would email or call the day after, asking when the next test was.

The cost: a karate school running monthly belt tests with 30 eligible students at 65% attendance loses ~10 belt promotions per month. At an average belt-test fee of $40 and a typical 4-month retention lift per successful belt test, that's $400 in direct revenue plus $1,200 in retention-attributed revenue per month.

## The fix: two SMS reminders

Per eligible student, send:

1. **7 days before** — "Hey [parent name], [student name]'s belt test is next Saturday at 10am. Reply YES to confirm or RESCHED if you need to move it."
2. **24 hours before** — "Quick reminder: [student name]'s belt test is tomorrow at 10am. Bring [requirements]. We can't wait to see them go for [next belt color]."

Both messages are pre-templated in Combat CRM; the academy owner approves once per month.

## What we measured

After 90 days across 4 academies that adopted the pattern:

- Belt-test attendance: **65% → 92%**
- Same-week reschedule rate: **3% → 18%** (parents who couldn't make the original day moved instead of no-showing)
- Parent inquiries about "when is the next test?": **dropped to near zero**
- Net belt promotions per month: **+38% across the 4 academies**

## Why it works

The 7-day reminder lets parents reschedule when their life changes; the 24-hour reminder catches the parents who genuinely forgot. Together they convert most of the "would have no-showed" attendance into either an actual attendance or a planned reschedule.

Combat Calendar + Combat CRM ships this pattern by default for any event-type tagged as a belt test. If you run a karate, TKD, or BJJ academy and want to add it to your existing site, [get in touch](/contact).`,
  },
];

export function getJournalPostBySlug(slug: string): JournalPostSeed | undefined {
  return JOURNAL_POSTS.find((p) => p.slug === slug);
}
