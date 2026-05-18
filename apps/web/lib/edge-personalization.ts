// CIE-21: Edge-personalized homepage by niche. Only two safe personalization
// slots: hero subheadline + featured comparator order. Selection comes from
// referrer, geo, UTM, and the `cc_niche` cookie. Output is cache-keyed by
// (niche, geo, campaign) and logged to PostHog for experiment analysis.

import { cookies, headers } from "next/headers";

import type { NicheSlug } from "@/lib/content/niches";

export type HomepageVariant = {
  niche: NicheSlug | null;
  campaign: string | null;
  geo: string | null;
  heroSub: string;
  featuredOrder: NicheSlug[];
  cacheKey: string;
};

const DEFAULT_ORDER: NicheSlug[] = ["bjj", "mma", "muay-thai", "karate", "krav-maga", "taekwondo", "kickboxing", "mixed-martial-arts"];

const NICHE_HERO_COPY: Record<NicheSlug, string> = {
  bjj: "Live before/after portfolio for BJJ academies. Drag the divider yourself between the real old site and the real new site.",
  mma: "Live before/after portfolio for MMA gyms — single-funnel rebuilds that don't drown your fight team in five competing CTAs.",
  "muay-thai": "Live before/after portfolio for Muay Thai gyms — beginner-first hero, lineage in the trust slot, championship results staying where they belong.",
  "krav-maga": "Live before/after portfolio for Krav Maga schools — confidence over fear, skill over threats, KMG credibility intact.",
  karate: "Live before/after portfolio for karate dojos — belt journey on the hero, parents enrolling at the trial, after-school filling up.",
  kickboxing: "Live before/after portfolio for kickboxing gyms — cardio funnel and fight funnel both win without fighting each other.",
  taekwondo: "Live before/after portfolio for TKD schools — tournament team and rec classes split into funnels so both audiences thrive.",
  "mixed-martial-arts": "Live before/after portfolio for multi-discipline academies — IA that lets every audience find their funnel without the others getting in the way.",
};

function inferNicheFromReferrer(ref: string | null): NicheSlug | null {
  if (!ref) return null;
  const lower = ref.toLowerCase();
  if (lower.includes("bjj") || lower.includes("jiu-jitsu") || lower.includes("ibjjf")) return "bjj";
  if (lower.includes("mma") || lower.includes("sherdog")) return "mma";
  if (lower.includes("muaythai") || lower.includes("muay-thai")) return "muay-thai";
  if (lower.includes("krav")) return "krav-maga";
  if (lower.includes("karate")) return "karate";
  if (lower.includes("taekwondo") || lower.includes("tkd")) return "taekwondo";
  if (lower.includes("kickbox")) return "kickboxing";
  return null;
}

export async function resolveHomepageVariant(): Promise<HomepageVariant> {
  const h = await headers();
  const c = await cookies();
  const utm = h.get("x-utm-niche") ?? h.get("x-utm-campaign") ?? null;
  const referer = h.get("referer");
  const country = h.get("cf-ipcountry") ?? h.get("x-vercel-ip-country") ?? null;
  const explicitCookie = c.get("cc_niche")?.value as NicheSlug | undefined;

  const niche: NicheSlug | null =
    explicitCookie ?? inferNicheFromReferrer(utm) ?? inferNicheFromReferrer(referer);
  const heroSub = niche ? NICHE_HERO_COPY[niche] : NICHE_HERO_COPY.bjj;
  const featuredOrder = niche
    ? [niche, ...DEFAULT_ORDER.filter((n) => n !== niche)]
    : DEFAULT_ORDER;
  const cacheKey = `${niche ?? "default"}|${country ?? "us"}|${utm ?? "none"}`;

  return {
    niche,
    campaign: utm,
    geo: country,
    heroSub,
    featuredOrder,
    cacheKey,
  };
}
