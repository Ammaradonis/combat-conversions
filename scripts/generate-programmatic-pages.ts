#!/usr/bin/env tsx
/**
 * PLAN.md §7.10 — programmatic SEO matrix (E-25).
 *
 * Generate a niche × city matrix of draft programmatic pages. Each draft is
 * created with isPublished=false and routed to the Payload "Programmatic page
 * review" queue. Founder reviews, edits, or rejects each one. No page goes
 * live without human approval.
 *
 * Quality gates:
 *  - Skip cells where the city blurb is < 80 words.
 *  - Skip cells where neither the niche nor a neighboring city has a related
 *    project (configurable via --force-empty).
 *  - Reject drafts with qualityScore < 7 (anti-spam, slop avoidance).
 *
 * Run locally:
 *   pnpm tsx scripts/generate-programmatic-pages.ts --limit=50 --dry-run
 *   pnpm tsx scripts/generate-programmatic-pages.ts --limit=50 --apply
 *
 * The --apply flag would, in production, call the Payload Local API and Anthropic
 * SDK; this Phase-7 stub prints the matrix and a sample prompt instead so the
 * pipeline shape is verifiable before Phase 8 LLM wiring.
 */

import { CITIES } from "../apps/web/lib/content/cities";
import { DEMO_PROJECTS } from "../apps/web/lib/content/demo-projects";
import { NICHES } from "../apps/web/lib/content/niches";

type Cell = {
  nicheSlug: string;
  nicheTitle: string;
  citySlug: string;
  cityName: string;
  cityRegion: string;
  hasRelatedProject: boolean;
  cityBlurbWords: number;
  shouldDraft: boolean;
  reason: string;
};

const args = new Map<string, string>();
for (const arg of process.argv.slice(2)) {
  const [k, v = "true"] = arg.replace(/^-+/, "").split("=");
  if (k) args.set(k, v);
}

const limit = Number(args.get("limit") ?? "240");
const dryRun = !args.has("apply");

function buildPrompt(cell: Cell): string {
  const related = DEMO_PROJECTS.filter((p) => p.nichePayloadKey === cell.nicheSlug.replace("-", "_"))
    .slice(0, 3)
    .map((p) => `- ${p.clientName} (${p.clientLocation}): ${p.tagline}`)
    .join("\n");
  return `You are drafting a niche × city landing page for Combat Conversions.

Niche: ${cell.nicheTitle}
City: ${cell.cityName}, ${cell.cityRegion}

Constraints:
1. Hero copy must mention the city + niche specifically. No generic placeholders.
2. Body: 6 sections that reference real local landmarks, the city's martial-arts
   scene, related case studies (if any), our process. Avoid hallucinated facts.
3. FAQ: 8 questions targeting the city + niche intersection.
4. JSON-LD: Service + LocalBusiness + FAQPage.
5. Output a qualityScore from 1-10 rating self-confidence in factual accuracy
   and local relevance. Pages scoring < 7 are auto-rejected.

Related case studies in this niche:
${related || "(none yet)"}

Return JSON with shape:
{ hero: { eyebrow, headline, sub }, intro, faq: [{q,a}], relatedProjectIds: [], qualityScore: number, qualityNotes: string }
`;
}

function evaluateCell(nicheSlug: string, nicheTitle: string, city: (typeof CITIES)[number]): Cell {
  const hasRelatedProject = DEMO_PROJECTS.some(
    (p) => p.nichePayloadKey === nicheSlug.replace("-", "_"),
  );
  const wordCount = city.blurb.split(/\s+/).filter(Boolean).length;
  const cityHasBlurb = wordCount >= 80;
  const shouldDraft = hasRelatedProject && cityHasBlurb;
  let reason = "Drafting";
  if (!hasRelatedProject) reason = "Skipped: no related project in niche";
  else if (!cityHasBlurb) reason = "Skipped: city blurb < 80 words";
  return {
    nicheSlug,
    nicheTitle,
    citySlug: city.slug,
    cityName: city.name,
    cityRegion: city.region,
    hasRelatedProject,
    cityBlurbWords: wordCount,
    shouldDraft,
    reason,
  };
}

async function main() {
  const cells: Cell[] = [];
  for (const niche of NICHES) {
    for (const city of CITIES) {
      cells.push(evaluateCell(niche.slug, niche.title, city));
    }
  }
  const candidates = cells.filter((c) => c.shouldDraft).slice(0, limit);
  const skipped = cells.filter((c) => !c.shouldDraft);

  process.stdout.write(
    `Programmatic page matrix: ${cells.length} total cells, ${candidates.length} drafting, ${skipped.length} skipped.\n`,
  );

  if (candidates[0]) {
    process.stdout.write(`\nSample prompt for ${candidates[0].nicheSlug} × ${candidates[0].citySlug}:\n---\n${buildPrompt(candidates[0])}---\n`);
  }

  if (dryRun) {
    process.stdout.write(`\nDRY RUN — no Payload writes. Pass --apply to enqueue drafts (Phase 8 wires the LLM call).\n`);
    return;
  }

  process.stdout.write(
    `\nApply mode is enabled but the Phase-7 generator does not yet call Anthropic.\nIn Phase 8: this loop becomes anthropic.messages.create({ model: "claude-sonnet-4-6", ... }) + Payload.create({ collection: "programmatic-pages", data: { ..., isPublished: false } }).\n`,
  );
}

main().catch((error) => {
  process.stderr.write(`generate-programmatic-pages failed: ${(error as Error).message}\n`);
  process.exit(1);
});
