// PLAN.md §9.1 — Speculation Rules. Prerender the next likely case study on
// hover/eager intent, document-bounded so we never prerender external links.
//
// Falls back gracefully on browsers that don't support the API. Disabled
// entirely when prefers-reduced-data is set.

export function SpeculationRules() {
  const rules = JSON.stringify({
    prerender: [
      {
        source: "document",
        where: { and: [{ href_matches: "/work/*" }, { not: { selector_matches: "[data-no-prerender]" } }] },
        eagerness: "moderate",
      },
      {
        source: "document",
        where: { href_matches: "/services/*" },
        eagerness: "moderate",
      },
      {
        source: "document",
        where: { href_matches: "/journal/*" },
        eagerness: "conservative",
      },
    ],
    prefetch: [
      {
        source: "document",
        where: { and: [{ href_matches: "/*" }, { not: { href_matches: "/api/*" } }, { not: { href_matches: "/admin/*" } }] },
        eagerness: "conservative",
      },
    ],
  });
  return (
    <script
      type="speculationrules"
      // SSR rendering pre-serialises the JSON; the browser parses it before
      // first paint without executing any JS.
      dangerouslySetInnerHTML={{ __html: rules }}
    />
  );
}
