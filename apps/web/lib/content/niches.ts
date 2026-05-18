export type NicheSlug =
  | "bjj"
  | "mma"
  | "muay-thai"
  | "krav-maga"
  | "karate"
  | "kickboxing"
  | "taekwondo"
  | "mixed-martial-arts";

export type NicheContent = {
  slug: NicheSlug;
  payloadKey: string;
  routeSegment: string;
  title: string;
  shortLabel: string;
  hero: { eyebrow: string; headline: string; sub: string };
  painPoints: string[];
  outcomes: string[];
  faqs: { q: string; a: string }[];
  accentColor: string;
};

export const NICHES: NicheContent[] = [
  {
    slug: "bjj",
    payloadKey: "bjj",
    routeSegment: "bjj-academy-websites",
    title: "BJJ Academy Websites",
    shortLabel: "BJJ",
    hero: {
      eyebrow: "Brazilian Jiu-Jitsu academies",
      headline: "Your BJJ academy's website is leaking trial sign-ups",
      sub: "Adult fundamentals, women's program, and kids classes all compete for one CTA. We rebuild the trial path so beginners book before they bounce.",
    },
    painPoints: [
      "Trial offer hidden below schedule grid",
      "Mobile booking flow takes 7+ taps",
      "No distinction between adult fundamentals, no-gi, and kids classes",
      "Coach lineage buried in About page",
    ],
    outcomes: [
      "Beginner-friendly first-class booking on the hero",
      "Schedule grouped by experience level, not just time",
      "Mat fees, gi requirements, and parking answered before the form",
      "Belt promotion proof and coach lineage in trust slot",
    ],
    faqs: [
      { q: "How long does a BJJ academy website rebuild take?", a: "Most academy revamps ship in 4–6 weeks: 1 week audit + IA, 2–3 weeks design + build, 1 week launch + 90-day optimization queue." },
      { q: "Do you replace my existing Mindbody / Kicksite integration?", a: "We keep your roster system but rebuild the visitor-facing layer. Trial signups, class info, and parent communication move to our Combat Calendar; member portal stays where it is." },
      { q: "Will the new site rank for 'BJJ near me'?", a: "Yes — every site we ship hits Lighthouse SEO ≥ 95 with LocalBusiness + Service + FAQ JSON-LD, and we publish niche × city pages for the cities you serve." },
      { q: "What happens to my old testimonials and reviews?", a: "We migrate them into the Testimonials collection with attribution and embed them next to the booking CTA — that's the spot where they actually shift conversion." },
      { q: "Do you handle the gi-vs-no-gi schedule split?", a: "Yes. Schedule cards are tagged by discipline, experience level, and instructor so visitors filter to what they actually want to try." },
      { q: "Can parents see if their kid's class is full before booking?", a: "Yes — Combat Calendar exposes per-event capacity and waitlist state in real time." },
      { q: "What about IBJJF affiliations and rank verification?", a: "We surface the federation badges in your About section and link belt promotion records to your instructor bios." },
      { q: "How do you handle drop-in visitors vs. members?", a: "Drop-in pricing, gi rental, and waiver flow live on a dedicated /drop-in page so members aren't competing with first-timers for booking attention." },
      { q: "Do you support multi-location academies?", a: "Yes — each location gets its own /locations/[city] page sharing the core branding, schedule, and trust signals." },
      { q: "What is your pricing for a BJJ academy site?", a: "We scope per academy after a free audit. Most projects land in a $4.5K–$12K range depending on integrations, content load, and number of locations." },
    ],
    accentColor: "#1a57ff",
  },
  {
    slug: "mma",
    payloadKey: "mma",
    routeSegment: "mma-gym-websites",
    title: "MMA Gym Websites",
    shortLabel: "MMA",
    hero: {
      eyebrow: "Mixed Martial Arts gyms",
      headline: "Your MMA gym's site has too many programs and zero focus",
      sub: "Striking, grappling, conditioning, fight team — each fights for the hero. We rebuild around the visitor's actual journey: try, train, compete.",
    },
    painPoints: [
      "Hero juggles 5 different programs at once",
      "Fight team page disconnected from beginner offer",
      "No clear entry point for 'I want to try MMA'",
      "Class schedule reads like a coach's whiteboard",
    ],
    outcomes: [
      "One beginner-first hero with secondary fight team rail",
      "Program landing pages organized by intent (fitness vs. competition)",
      "Conditioning and strength sessions surfaced as supplemental, not core",
      "Fight team record and coach bios moved to a credibility slot",
    ],
    faqs: [
      { q: "Do you build sites for MMA gyms that also have a separate BJJ academy?", a: "Yes — we treat them as related properties with shared trust signals and cross-linked schedules." },
      { q: "Will my fight team and competition record be featured?", a: "Yes, but in the credibility slot, not the hero. The hero is for the visitor; the fight team is the proof." },
      { q: "Can you integrate with my MMA scoring app or fight record provider?", a: "We can fetch from Sherdog/Tapology via API or import a CSV, your choice." },
      { q: "How do you handle gi vs. no-gi vs. striking schedules?", a: "Programs are tagged by discipline and grouped on the schedule with toggleable filters." },
      { q: "Do you make sites for women's-only MMA programs?", a: "Yes, and we treat the women's program as its own funnel with dedicated proof, schedule, and trial booking." },
      { q: "What's the launch timeline for an MMA gym site?", a: "4–8 weeks depending on whether you have a fight team page, multi-location, and integration requirements." },
      { q: "Will the new site help me sign more cage-fight athletes?", a: "Indirectly — better-organized credibility signals (record, lineage, gym alumni) help, but the site primarily moves trial and membership numbers." },
      { q: "Do you embed video clips of fights or training?", a: "No video, per our portfolio policy — the live site itself is the demo. We use stills and metric callouts." },
      { q: "What if my gym shares space with a CrossFit or boxing studio?", a: "We can build a parent site with sub-brands for each discipline sharing booking infrastructure." },
      { q: "How do you handle waivers, photo releases, and minors?", a: "Combat Calendar collects waivers at booking; minor flow requires a parent email step before slot is held." },
    ],
    accentColor: "#dc2626",
  },
  {
    slug: "muay-thai",
    payloadKey: "muay_thai",
    routeSegment: "muay-thai-websites",
    title: "Muay Thai Websites",
    shortLabel: "Muay Thai",
    hero: {
      eyebrow: "Muay Thai schools",
      headline: "Your Muay Thai gym's site doesn't show what an intro class actually feels like",
      sub: "Pad work, clinch, conditioning — beginners want to know they won't get hurt. We rebuild the trial path to answer that before the form.",
    },
    painPoints: [
      "Trial class messaging conflated with fight prep",
      "No distinction between Muay Thai cardio and traditional",
      "Wai khru and traditional respect signals missing",
      "Conditioning class confused with full Muay Thai",
    ],
    outcomes: [
      "Beginner-focused 'first pad session' offer in hero",
      "Cardio Thai vs. traditional Thai split into 2 funnels",
      "Camp lineage and Kru credentials in trust slot",
      "Conditioning surfaced as supplemental skill builder",
    ],
    faqs: [
      { q: "Can you preserve the traditional Thai aesthetic?", a: "Yes — we use respect signals (Kru lineage, traditional camp affiliations, wai khru) prominently without making the site feel exclusive." },
      { q: "How do you handle private padwork bookings?", a: "Combat Calendar treats privates as event-types with their own pricing and instructor availability." },
      { q: "Will beginners feel safe trying the first class?", a: "That's the whole point of the rebuild. Beginner reassurance — no sparring required, gear provided, what to expect — lives above the booking CTA." },
      { q: "Do you build sites for fight gyms vs. fitness-focused gyms?", a: "Yes, both. The IA differs: fight gyms surface team record and amateur belt path; fitness gyms surface cardio and skill ladder." },
      { q: "What about authentic Thai-language pages?", a: "We can ship a Thai mirror page if you serve a meaningful Thai-speaking population in your city." },
      { q: "Can you integrate with my existing Mindbody schedule?", a: "We replace the visitor-facing schedule with Combat Calendar; member roster stays in Mindbody if you want." },
      { q: "Will it be mobile-first?", a: "Always. Muay Thai gyms see 70%+ mobile traffic. The trial booking flow is built for thumbs." },
      { q: "How long does the build take?", a: "4–6 weeks for a single-location Muay Thai gym; 6–8 weeks if you also run BJJ or MMA programs." },
      { q: "Do you build sites for kids' Muay Thai programs?", a: "Yes, and they get the same parent-comm features as our karate and TKD builds." },
      { q: "What if I share space with another martial art?", a: "We can build a parent site with sub-brands or treat each program as its own service page sharing booking infrastructure." },
    ],
    accentColor: "#f59e0b",
  },
  {
    slug: "krav-maga",
    payloadKey: "krav_maga",
    routeSegment: "krav-maga-websites",
    title: "Krav Maga Websites",
    shortLabel: "Krav Maga",
    hero: {
      eyebrow: "Krav Maga schools",
      headline: "Your Krav Maga site sells fear, not skill",
      sub: "Self-defense is the outcome; training is the path. We rebuild the messaging so beginners book because they trust your method, not because the headline scared them.",
    },
    painPoints: [
      "Hero leans on threat imagery instead of skill outcome",
      "No clarity on Krav Maga lineage or certification",
      "Women's safety classes mixed into general schedule",
      "First class messaging vague on what to expect",
    ],
    outcomes: [
      "Hero focused on confidence + skill, not fear",
      "Lineage badge (KMG/IKMF/etc.) in credibility slot",
      "Women's-specific programming gets dedicated funnel",
      "First-class expectations explicit (clothing, intensity, partners)",
    ],
    faqs: [
      { q: "Do you build sites for KMG, IKMF, or Krav Federation affiliates?", a: "Yes, and we surface the affiliation prominently — it's a major trust signal in Krav Maga." },
      { q: "Can you handle law-enforcement and military programs separately?", a: "Yes — those become their own /programs/le or /programs/military pages with different booking flows and waiver requirements." },
      { q: "How do you avoid the 'scary' tone most Krav sites have?", a: "Skill-led headlines, confidence imagery, and outcome-focused proof. The fear-based hero converts worse than the skill-based one in our tests." },
      { q: "Will the site help me run women's-only self-defense seminars?", a: "Yes — seminars are first-class citizens in Combat Calendar with their own event-type, pricing, and follow-up sequences." },
      { q: "Can I add a self-defense blog or video library?", a: "Blog yes; video library yes but kept off the main funnel so it doesn't drown the trial CTA." },
      { q: "What about pricing for private lessons or small groups?", a: "Private and semi-private lessons get their own event-types in Combat Calendar with per-instructor availability." },
      { q: "Will the new site reduce inquiry-form spam?", a: "Yes — booking-first replaces form-first, and form-protection (rate limit + Turnstile) reduces spam to near-zero." },
      { q: "How long does a Krav Maga site rebuild take?", a: "4–6 weeks for a single program; 6–8 weeks if you also run BJJ, MMA, or kids' classes alongside." },
      { q: "Do you support level-based curriculum (Level 1–5 / P1–P5)?", a: "Yes — class cards are tagged by curriculum level and visitors filter by where they are." },
      { q: "Will the site rank for 'self-defense classes near me'?", a: "Yes, with the same SEO foundation we use for BJJ and MMA: Lighthouse ≥ 95, full JSON-LD, programmatic city pages." },
    ],
    accentColor: "#7c3aed",
  },
  {
    slug: "karate",
    payloadKey: "karate",
    routeSegment: "karate-school-websites",
    title: "Karate School Websites",
    shortLabel: "Karate",
    hero: {
      eyebrow: "Karate dojos",
      headline: "Your karate school's site loses parents at the schedule page",
      sub: "Parents want to know belt progression, safety, and timing. We rebuild the trial flow to answer those before the booking form.",
    },
    painPoints: [
      "Belt progression hidden in About page",
      "Kids vs. adults vs. family classes blurred in one schedule",
      "Tournament prep mixed with recreational track",
      "No parent-comm preview (testimonials, FAQ, what to expect)",
    ],
    outcomes: [
      "Kids program as the front door (with adult/family rails)",
      "Belt promotion timeline explicit on hero",
      "Tournament team gets its own page, not main funnel",
      "Parent-comm SMS preview + first-class checklist",
    ],
    faqs: [
      { q: "Do you handle Shotokan, Goju-Ryu, Kyokushin, and other styles?", a: "Yes — we keep your style's traditional terminology and lineage front and center while modernizing the visitor experience." },
      { q: "Will the site work for ATA, ITF, WKF, or independent dojos?", a: "All of them. Affiliation badges go in the trust slot." },
      { q: "Can you handle belt testing schedules and notifications?", a: "Yes — Combat Calendar supports recurring belt tests with auto-notify for parents 7 and 1 days before." },
      { q: "Will parents be able to pay tuition online?", a: "We integrate with your existing payment processor (Stripe, ACH, etc.) for online tuition; the new site does not replace your billing." },
      { q: "Do you offer parent communication features?", a: "Yes — SMS reminders for tests and tournaments, plus a parent portal preview on the playground." },
      { q: "How do you handle after-school pickup program signups?", a: "After-school is its own event-type with capacity, route, and pickup-time fields." },
      { q: "Can you preserve our dojo etiquette and tradition messaging?", a: "Yes — etiquette, bowing, and dojo kun stay prominent; we don't sanitize the tradition." },
      { q: "What about tournament prep and competition team?", a: "Tournament prep is its own program page with try-out flow separate from rec membership." },
      { q: "How long is the build?", a: "3–5 weeks for a single-location dojo; 5–7 weeks for multi-location or multi-program." },
      { q: "Do you provide ongoing maintenance?", a: "Yes — 90-day post-launch optimization included, optional retainer after that." },
    ],
    accentColor: "#0ea5e9",
  },
  {
    slug: "kickboxing",
    payloadKey: "kickboxing",
    routeSegment: "kickboxing-website-design",
    title: "Kickboxing Website Design",
    shortLabel: "Kickboxing",
    hero: {
      eyebrow: "Kickboxing & cardio kickboxing gyms",
      headline: "Your kickboxing site can't tell fitness from fight prep",
      sub: "Cardio kickboxers and amateur fighters want different things. We split the funnel so neither audience bounces.",
    },
    painPoints: [
      "Cardio class messaging hijacks the fight-prep audience",
      "Heavy-bag work conflated with sparring",
      "No first-class fit assessment for new students",
      "Membership tiers buried at the bottom",
    ],
    outcomes: [
      "Cardio funnel for fitness; fighter funnel for skill",
      "Heavy-bag-only vs. partner-work classes clearly marked",
      "First-class assessment + fitness baseline survey",
      "Membership tiers compared with conversion-optimized table",
    ],
    faqs: [
      { q: "Do you handle gyms that run kickboxing alongside boxing?", a: "Yes — we treat boxing and kickboxing as sibling programs with shared booking infrastructure." },
      { q: "Will the site convert cardio-focused visitors as well as fight-focused ones?", a: "Yes — that's the entire point of the funnel split." },
      { q: "Can you integrate with my Mindbody / Zen Planner?", a: "We replace the visitor-facing booking layer with Combat Calendar; member roster stays in your existing system." },
      { q: "Do you build sites for women's kickboxing programs?", a: "Yes, and they get dedicated trial paths and trust signals." },
      { q: "How do you handle no-contact vs. light-contact vs. full-contact?", a: "Contact level is a tag on each class card so visitors filter to their comfort." },
      { q: "Will it support corporate group bookings?", a: "Yes — corporate events get their own event-type with custom waiver and invoicing flow." },
      { q: "Can you add a personal-training booking option?", a: "Yes — PT and small group are first-class event-types in Combat Calendar." },
      { q: "How long does the build take?", a: "4–6 weeks; longer if multi-location." },
      { q: "Will the site rank for 'kickboxing class near me'?", a: "Yes, with the same SEO foundation as our other niche builds." },
      { q: "Do you handle the 'fitness vs. martial art' positioning conflict?", a: "Yes — that's literally the strategy work in week 1 of the engagement." },
    ],
    accentColor: "#ec4899",
  },
  {
    slug: "taekwondo",
    payloadKey: "taekwondo",
    routeSegment: "taekwondo-website-design",
    title: "Taekwondo Website Design",
    shortLabel: "Taekwondo",
    hero: {
      eyebrow: "Taekwondo schools",
      headline: "Your TKD school's site doesn't show the path from white belt to black",
      sub: "Parents enroll kids because they trust the belt journey. We make that journey visible from the hero down.",
    },
    painPoints: [
      "Belt path invisible until the FAQ",
      "Tournament team buried under family classes",
      "Sparring vs. forms vs. board breaking unclear",
      "After-school program not differentiated from regular classes",
    ],
    outcomes: [
      "Belt path visualized on hero (white → black timeline)",
      "Tournament team prominently linked but funnel-separated",
      "Sparring, forms (poomsae), board breaking surfaced per program",
      "After-school program as standalone funnel with pickup details",
    ],
    faqs: [
      { q: "Do you handle WT, ITF, and ATA schools?", a: "Yes, with affiliation-specific terminology, ranking, and certification badges." },
      { q: "Will the site show our tournament schedule and team results?", a: "Yes — tournament listings and results live in a dedicated /team page." },
      { q: "Can parents see belt promotion timelines for their kids?", a: "We don't host the LMS, but we link to your existing system (Kicksite, Mindbody, etc.) and show the typical belt path on the public site." },
      { q: "How do you handle the differences between WT poomsae and ITF tul?", a: "We use your federation's terminology consistently across the site." },
      { q: "Will the new site support multi-location dojangs?", a: "Yes, each location gets its own /locations/[city] page with shared branding." },
      { q: "Can you integrate online tuition payment?", a: "We integrate with your existing processor; we don't replace billing." },
      { q: "What about tournament prep team try-outs?", a: "Try-outs are an event-type in Combat Calendar with their own application flow." },
      { q: "Do you handle Olympic-style sparring programs?", a: "Yes, and we surface them as advanced track separate from rec classes." },
      { q: "How long does the build take?", a: "4–6 weeks for a single location; 6–8 weeks for multi." },
      { q: "Do you support Korean-language pages?", a: "We can ship a Korean mirror page if you serve a meaningful Korean-speaking population." },
    ],
    accentColor: "#10b981",
  },
  {
    slug: "mixed-martial-arts",
    payloadKey: "mixed",
    routeSegment: "mixed-martial-arts-website",
    title: "Mixed Martial Arts Website",
    shortLabel: "Mixed",
    hero: {
      eyebrow: "Multi-discipline academies",
      headline: "Your multi-discipline academy's site can't decide what it is",
      sub: "BJJ, Muay Thai, MMA, kids — one site, four audiences. We rebuild the IA so each audience finds their funnel without the others getting in the way.",
    },
    painPoints: [
      "Hero juggles four different audiences at once",
      "Cross-discipline schedule reads as noise",
      "Kids program competes with adult fight prep",
      "No clear 'I want to try X' entry point",
    ],
    outcomes: [
      "Hero with single primary action + 3 program rails",
      "Schedule filtered by discipline with toggle persistence",
      "Kids program isolated into its own funnel + parent comm preview",
      "Program landing pages per discipline with dedicated trial flow",
    ],
    faqs: [
      { q: "Do you handle academies with 4+ disciplines?", a: "Yes, that's our default. We structure as parent academy + per-discipline service pages." },
      { q: "How do you decide which program goes on the hero?", a: "Audit data: trial-signup share, search volume, profit margin. The largest funnel wins the hero." },
      { q: "Can the site support cross-discipline memberships?", a: "Yes — membership tiers can include access to multiple disciplines, billed once." },
      { q: "What if I add a new discipline mid-engagement?", a: "Easy — Payload pages are content-driven, you can add a new /programs/[discipline] page yourself." },
      { q: "Will the schedule be searchable by instructor?", a: "Yes — schedule cards are filterable by discipline, instructor, level, and time." },
      { q: "Do you handle kids vs. adults vs. family classes?", a: "Yes, each is a tag on class cards and a separate funnel." },
      { q: "Can you integrate with my existing CRM?", a: "Or you can switch to Combat CRM, which is built into the platform. Your call." },
      { q: "How long does a multi-discipline build take?", a: "6–10 weeks depending on integrations and number of disciplines." },
      { q: "Will all my SEO transfer over?", a: "Yes — we map every existing URL to a new equivalent with 301 redirects and a full crawl audit." },
      { q: "Do you provide ongoing optimization?", a: "Yes — 90-day post-launch sprint included, optional retainer after." },
    ],
    accentColor: "#6366f1",
  },
];

export function getNicheByRoute(segment: string): NicheContent | undefined {
  return NICHES.find((n) => n.routeSegment === segment);
}

export function getNicheByPayloadKey(key: string): NicheContent | undefined {
  return NICHES.find((n) => n.payloadKey === key);
}
