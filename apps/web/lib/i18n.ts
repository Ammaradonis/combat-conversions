// Tiny i18n loader (PLAN.md §8.9). The full next-intl integration arrives in
// Phase 9; for now we expose a synchronous getter so server components can
// surface a localised string when they know the locale (e.g., resolved from
// `Accept-Language` header or URL prefix).

import en from "@/messages/en.json";
import es from "@/messages/es.json";
import pt from "@/messages/pt.json";

export type Locale = "en" | "es" | "pt";

const BUNDLES: Record<Locale, Record<string, unknown>> = { en, es, pt };

export function getMessages(locale: Locale = "en"): Record<string, unknown> {
  return BUNDLES[locale] ?? BUNDLES.en;
}

export function getMessage(locale: Locale, path: string): string {
  const bundle = getMessages(locale);
  const segments = path.split(".");
  let current: unknown = bundle;
  for (const segment of segments) {
    if (typeof current !== "object" || current === null) return path;
    current = (current as Record<string, unknown>)[segment];
  }
  return typeof current === "string" ? current : path;
}

export function detectLocaleFromHeader(acceptLanguage: string | null): Locale {
  if (!acceptLanguage) return "en";
  const lower = acceptLanguage.toLowerCase();
  if (lower.startsWith("es") || lower.includes(",es")) return "es";
  if (lower.startsWith("pt") || lower.includes(",pt")) return "pt";
  return "en";
}
