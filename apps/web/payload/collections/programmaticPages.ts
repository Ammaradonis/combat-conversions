// Programmatic SEO matrix (PLAN.md §7.10, E-25). Niche × city pages drafted
// by Claude Sonnet 4.6 and gated behind founder review before publish.

import type { CollectionConfig } from "payload";

import { adminOnly, editorsAndAdmins, publicRead } from "../access";
import { programmaticPageAfterChangeIngest } from "../hooks/rag-ingest";

const NICHES = [
  "bjj",
  "mma",
  "muay_thai",
  "krav_maga",
  "karate",
  "taekwondo",
  "kickboxing",
  "mixed",
] as const;

export const Cities: CollectionConfig = {
  slug: "cities",
  dbName: "cities",
  admin: { useAsTitle: "name", group: "Programmatic SEO" },
  access: {
    read: publicRead,
    create: editorsAndAdmins,
    update: editorsAndAdmins,
    delete: adminOnly,
  },
  fields: [
    { name: "slug", type: "text", required: true, unique: true, index: true },
    { name: "name", type: "text", required: true },
    { name: "region", type: "text", required: true },
    { name: "country", type: "text", required: true, defaultValue: "US" },
    { name: "geo", type: "json", required: true, defaultValue: { lat: 0, lon: 0 } },
    { name: "blurb", type: "textarea", required: true },
    {
      name: "populationBracket",
      type: "select",
      required: true,
      options: [
        { label: "Small", value: "small" },
        { label: "Mid", value: "mid" },
        { label: "Large", value: "large" },
      ],
    },
    {
      name: "marketSizeBucket",
      type: "select",
      required: true,
      options: [
        { label: "Low", value: "low" },
        { label: "Medium", value: "medium" },
        { label: "High", value: "high" },
      ],
    },
  ],
  timestamps: true,
};

export const ProgrammaticPages: CollectionConfig = {
  slug: "programmatic-pages",
  dbName: "programmatic_pages",
  admin: {
    useAsTitle: "slug",
    defaultColumns: ["slug", "niche", "city", "qualityScore", "isPublished", "lastReviewedAt"],
    group: "Programmatic SEO",
  },
  access: {
    read: publicRead,
    create: editorsAndAdmins,
    update: editorsAndAdmins,
    delete: adminOnly,
  },
  fields: [
    { name: "slug", type: "text", required: true, unique: true, index: true },
    {
      name: "niche",
      type: "select",
      required: true,
      options: NICHES.map((value) => ({ label: value, value })),
    },
    {
      name: "city",
      type: "relationship",
      relationTo: "cities",
      required: true,
    },
    { name: "hero", type: "json", required: true },
    { name: "intro", type: "richText", required: true },
    { name: "faq", type: "json", required: true, defaultValue: [] },
    { name: "relatedProjectIds", type: "json", defaultValue: [] },
    { name: "qualityScore", type: "number", min: 1, max: 10, required: true, defaultValue: 5 },
    { name: "qualityNotes", type: "textarea" },
    {
      name: "draftSource",
      type: "select",
      options: [
        { label: "Claude Sonnet 4.6", value: "sonnet-4-6" },
        { label: "Claude Haiku 4.5", value: "haiku-4-5" },
        { label: "Manual", value: "manual" },
      ],
      defaultValue: "sonnet-4-6",
    },
    { name: "draftedAt", type: "date" },
    { name: "lastReviewedAt", type: "date" },
    { name: "lastReviewedById", type: "text" },
    { name: "publishedAt", type: "date" },
    { name: "isPublished", type: "checkbox", defaultValue: false },
    {
      name: "rejectedReason",
      type: "textarea",
      admin: { description: "Why this page was rejected (feedback loop for prompt evaluation)." },
    },
  ],
  hooks: {
    afterChange: [programmaticPageAfterChangeIngest],
  },
  timestamps: true,
};
