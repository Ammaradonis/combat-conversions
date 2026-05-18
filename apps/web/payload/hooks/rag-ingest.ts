// Shared Payload afterChange hooks that enqueue RAG ingestion. The hook
// returns immediately; embeddings are written asynchronously so editors don't
// wait on OpenAI on Save (PLAN.md §8.1).

import type { CollectionAfterChangeHook } from "payload";

import { extractPlainTextFromLexical } from "@cc/ai/rag";
import type { IngestRecord } from "@cc/ai/embeddings";

import { ingestForRagAsync } from "@/lib/ai/rag";

function asString(value: unknown): string {
  if (typeof value === "string") return value;
  if (value == null) return "";
  return JSON.stringify(value);
}

function richTextToString(value: unknown): string {
  return extractPlainTextFromLexical(value).trim();
}

export const projectAfterChangeIngest: CollectionAfterChangeHook = ({ doc }) => {
  if (!doc?.id || !doc.publishedAt) return;
  const record: IngestRecord = {
    id: String(doc.id),
    kind: "project",
    title: asString(doc.clientName ?? doc.slug),
    summary: richTextToString(doc.summary),
    body: [
      asString(doc.tagline),
      richTextToString(doc.caseStudy),
      Array.isArray(doc.keyFeatures)
        ? (doc.keyFeatures as Array<{ title?: string; description?: string }>)
            .map((feature) => [feature.title, feature.description].filter(Boolean).join(": "))
            .join(" ")
        : "",
    ]
      .filter(Boolean)
      .join("\n\n"),
    metadata: {
      slug: doc.slug,
      niche: doc.niche,
      location: doc.clientLocation,
      tags: doc.techStack,
    },
  };
  ingestForRagAsync(record, "project", "en");
};

export const journalAfterChangeIngest: CollectionAfterChangeHook = ({ doc }) => {
  if (!doc?.id || !doc.publishedAt) return;
  const record: IngestRecord = {
    id: String(doc.id),
    kind: "journal",
    title: asString(doc.title),
    summary: asString(doc.excerpt),
    body: richTextToString(doc.body),
    metadata: {
      slug: doc.slug,
      tags: doc.tags,
    },
  };
  ingestForRagAsync(record, "journal", "en");
};

export const pageAfterChangeIngest: CollectionAfterChangeHook = ({ doc }) => {
  if (!doc?.id || !doc.publishedAt) return;
  const record: IngestRecord = {
    id: String(doc.id),
    kind: "page",
    title: asString(doc.title),
    summary: asString(doc.seoDescription),
    body: richTextToString(doc.body),
    metadata: { slug: doc.slug },
  };
  ingestForRagAsync(record, "page", "en");
};

export const programmaticPageAfterChangeIngest: CollectionAfterChangeHook = ({ doc }) => {
  if (!doc?.id || !doc.isPublished) return;
  const heroJson = (doc.hero ?? {}) as { headline?: string; sub?: string };
  const faqJson = (doc.faq ?? []) as Array<{ q?: string; a?: string }>;
  const record: IngestRecord = {
    id: String(doc.slug),
    kind: "programmatic",
    title: asString(heroJson.headline ?? doc.slug),
    summary: asString(heroJson.sub),
    body: [
      richTextToString(doc.intro),
      faqJson.map((entry) => `${entry.q ?? ""}\n${entry.a ?? ""}`).join("\n\n"),
    ]
      .filter(Boolean)
      .join("\n\n"),
    metadata: { slug: doc.slug, niche: doc.niche },
  };
  ingestForRagAsync(record, "programmatic", "en");
};
