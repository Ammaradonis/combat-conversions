export type CitySeed = {
  slug: string;
  name: string;
  region: string;
  country: string;
  geo: { lat: number; lon: number };
  blurb: string;
  populationBracket: "small" | "mid" | "large";
  marketSizeBucket: "low" | "medium" | "high";
};

export const CITIES: CitySeed[] = [
  {
    slug: "san-diego",
    name: "San Diego",
    region: "CA",
    country: "US",
    geo: { lat: 32.7157, lon: -117.1611 },
    blurb:
      "San Diego is the densest martial-arts city per capita on the West Coast. From the BJJ academies clustered around Mission Valley to the kickboxing studios off the 805 corridor, every neighborhood has its own training tradition. North Park leans young and urban with Muay Thai and MMA dominating, while neighborhoods like La Jolla and Del Mar lean family-focused with traditional TKD and Karate dojos. The military presence near Camp Pendleton drives unique demand for Krav Maga and combatives. Combat Conversions builds for that density — every site we ship treats local neighborhood SEO as a first-class concern, with NAP consistency, LocalBusiness JSON-LD, and city-specific landing pages that rank for searches like 'BJJ near Mission Valley' or 'Muay Thai in North Park'. Academy owners here compete on schedule flexibility, beginner-friendly intro paths, and credibility signals (lineage, federation affiliation, fight team record). The ones that win on the web are the ones whose sites match how their visitors actually search and decide.",
    populationBracket: "large",
    marketSizeBucket: "high",
  },
  {
    slug: "encinitas",
    name: "Encinitas",
    region: "CA",
    country: "US",
    geo: { lat: 33.0370, lon: -117.2920 },
    blurb:
      "Encinitas pairs a strong surf culture with a fast-growing BJJ and Muay Thai scene. Academy owners here compete on schedule flexibility for working professionals who train before or after work, and on family-friendly Saturday-morning kids classes that pull in the beach-town parent demographic. The town's small footprint means word-of-mouth matters more than in larger cities, but mobile-first SEO still picks up the steady inbound from the 5 freeway. Combat Conversions' work in Encinitas reflects that mix: trial flows that take less than a minute on a phone, parent-comm features that respect the rhythm of a beach town, and credibility signals (IBJJF lineage, kids program safety, gear rental availability) prominently placed beside the booking CTA. The Encinitas academies we've shipped for have seen 100%+ trial-signup lift inside the first 30 days, with most of the lift coming from mobile bookings on weekends.",
    populationBracket: "small",
    marketSizeBucket: "medium",
  },
  {
    slug: "carlsbad",
    name: "Carlsbad",
    region: "CA",
    country: "US",
    geo: { lat: 33.1581, lon: -117.3506 },
    blurb:
      "Carlsbad's martial-arts scene leans heavily into family programs and self-defense. Krav Maga and Karate dominate the local landscape, with strong after-school program demand from families with two working parents. The town's demographic mix — corporate professionals, military spouses, and active retirees — means academies serve four distinct audiences, and the websites that win are the ones that funnel each audience separately. Carlsbad builds we've shipped prioritize parent communication (SMS belt-test reminders, after-school pickup logistics, snack policy at booking), background-checked-staff trust signals, and clear belt-progression timelines on the hero. The local SEO picture is dominated by a few large academies, so neighborhood-targeted pages (Carlsbad Village, La Costa, Aviara) matter for the smaller, newer schools trying to break in. Our Carlsbad work consistently lifts after-school program enrollments to capacity.",
    populationBracket: "mid",
    marketSizeBucket: "medium",
  },
  {
    slug: "del-mar",
    name: "Del Mar",
    region: "CA",
    country: "US",
    geo: { lat: 32.9595, lon: -117.2653 },
    blurb:
      "Del Mar's family-focused dojos serve a small but high-conversion market. Parents here research deeply before enrolling — they compare belt-progression timelines, instructor credentials, after-school logistics, and tournament-team opportunities across multiple academies — and they stick with the dojo they pick for years. Average length-of-membership in Del Mar academies is roughly 2.5x the regional average. Our Del Mar builds emphasize belt-path clarity from the hero, transparent tuition and progression timelines, and parent-communication features that respect the high-involvement audience. The number of competing academies is small but the bar is high; sites that fail to convince parents in the first 30 seconds lose them to the established dojos with decades of local presence. Combat Conversions' Del Mar work focuses on long-term family enrollment, with conversion lifts visible across every grade cohort.",
    populationBracket: "small",
    marketSizeBucket: "medium",
  },
  {
    slug: "la-jolla",
    name: "La Jolla",
    region: "CA",
    country: "US",
    geo: { lat: 32.8328, lon: -117.2713 },
    blurb:
      "La Jolla's TKD and Karate schools serve a competitive, achievement-oriented family market. Tournament team preparation is a major differentiator — academies that produce regional or national medalists pull premium tuition and attract families willing to travel for training. The challenge is that the tournament team and the rec classes are two completely different audiences with different decision criteria, and most local academies' websites blur them into one. Our La Jolla builds split rec versus competition funnels so both audiences thrive: the rec funnel emphasizes belt progression and family-friendly scheduling, while the competition funnel emphasizes coach credentials, team record, and try-out logistics. Trial signups for rec classes and team try-out applications both grow because they stop competing for the same hero real estate. La Jolla parents expect a high standard of professionalism online, and the sites we ship there match that expectation.",
    populationBracket: "small",
    marketSizeBucket: "medium",
  },
  {
    slug: "north-park",
    name: "North Park",
    region: "CA",
    country: "US",
    geo: { lat: 32.7474, lon: -117.1297 },
    blurb:
      "North Park's gym scene leans young and urban. Muay Thai, MMA, and cardio kickboxing dominate; classical martial arts have a smaller foothold than in the surrounding family-oriented suburbs. The audience here is largely 20-something professionals and creatives who train for fitness, stress relief, and the occasional amateur fight or smoker. Mobile is non-negotiable: 75%+ of inbound traffic to North Park gym sites comes from phones, often on weekends or after work. Our North Park builds prioritize mobile-first booking flows, weekend trial slot availability, and a tone that matches the audience (less traditional, more direct). Cardio kickboxing and competitive Muay Thai often coexist in the same gym, and the sites we ship split those funnels so the cardio crowd doesn't bounce when they see fight footage. The North Park market rewards specificity and visual clarity over polish.",
    populationBracket: "small",
    marketSizeBucket: "medium",
  },
  {
    slug: "mira-mesa",
    name: "Mira Mesa",
    region: "CA",
    country: "US",
    geo: { lat: 32.9133, lon: -117.1414 },
    blurb:
      "Mira Mesa's diverse population supports a rich mix of martial-arts traditions. Krav Maga, TKD, BJJ, and traditional Karate all have a strong foothold, often serving families with deep roots in their style of choice — Korean-language signage at a TKD academy, Tagalog at a Filipino martial-arts school, Spanish-friendly intake at a BJJ club. Sites for Mira Mesa academies prioritize multilingual support and broad parent-communication features (SMS in the parent's preferred language, after-school logistics, tournament travel coordination). Local SEO matters intensely; the academies that own the 'martial arts in Mira Mesa' search-result page tend to also own the family enrollment volume. Our Mira Mesa builds focus on inclusivity, clarity, and family-oriented IA that doesn't assume English is the only language a parent reads at home.",
    populationBracket: "mid",
    marketSizeBucket: "medium",
  },
  {
    slug: "chula-vista",
    name: "Chula Vista",
    region: "CA",
    country: "US",
    geo: { lat: 32.6401, lon: -117.0842 },
    blurb:
      "Chula Vista is one of the fastest-growing martial-arts markets in southern California. Family-focused programs dominate, with strong demand for kids' BJJ, family Karate, and after-school tutoring tie-ins that overlap with academic-support programs. The local audience skews bilingual; Spanish-friendly intake, parent SMS in Spanish, and Spanish-language landing pages all materially move conversion. Our Chula Vista builds support bilingual Spanish/English content, high-volume after-school programs with pickup logistics built into booking, and family-tier membership pricing that mirrors what local parents actually buy. Combat Calendar handles waitlist management for capacity-constrained kids classes, which is a regular bottleneck for Chula Vista academies. The growth trajectory of this market means academies that get the website right early end up owning the local search results for years.",
    populationBracket: "large",
    marketSizeBucket: "high",
  },
  {
    slug: "oceanside",
    name: "Oceanside",
    region: "CA",
    country: "US",
    geo: { lat: 33.1959, lon: -117.3795 },
    blurb:
      "Oceanside's proximity to Camp Pendleton drives unique demand for self-defense, combatives, and tactical training. Military spouses, base employees, active-duty Marines, and veterans all train in Oceanside gyms, and each audience has different scheduling, waiver, and intensity requirements. Krav Maga and MMA have especially strong foothold; traditional martial arts also do well with military families. Our Oceanside builds support flexible scheduling for shift workers and deployed-spouse families, military-discount workflows built into booking, and credibility signals (lineage, instructor military background, base-friendly waivers) that earn trust with this audience. Local SEO has to compete with national franchise gyms targeting the same demographic, so neighborhood-specific pages (Oceanside Harbor, South Oceanside, Mission Avenue corridor) matter for visibility. We've shipped Oceanside builds that doubled trial bookings in 60 days, mostly driven by mobile-first booking that works around deployment schedules.",
    populationBracket: "mid",
    marketSizeBucket: "high",
  },
  {
    slug: "escondido",
    name: "Escondido",
    region: "CA",
    country: "US",
    geo: { lat: 33.1192, lon: -117.0864 },
    blurb:
      "Escondido's martial-arts community is family-rooted with multi-generational membership common — parents who trained as kids now bring their own children to the same dojo. Karate and TKD have the strongest historical presence, with a growing BJJ and Muay Thai scene catering to a younger adult audience. Our Escondido builds emphasize legacy, lineage, and long-term family enrollment, with belt-promotion records, alumni testimonials, and decades-of-presence signals prominently surfaced. The market is competitive but loyalty is high; academies that earn a parent typically keep the family for 5-10 years. Mobile SEO and Google Business Profile completeness matter intensely because parents discovering a new dojo overwhelmingly start with a 'martial arts near me' phone search. Escondido sites benefit from neighborhood-specific landing pages for the East Valley, Westfield Plaza, and Old Escondido districts.",
    populationBracket: "mid",
    marketSizeBucket: "medium",
  },
];

export function getCityBySlug(slug: string): CitySeed | undefined {
  return CITIES.find((c) => c.slug === slug);
}
