import type { CollectionConfig } from "payload";
import { revalidateTag } from "next/cache";

import { adminOnly, editorsAndAdmins, publicRead } from "../access";
import { projectAfterChangeIngest } from "../hooks/rag-ingest";

const NICHES = [
  "bjj",
  "mma",
  "muay_thai",
  "krav_maga",
  "karate",
  "taekwondo",
  "kickboxing",
  "mixed",
  "judo",
  "wrestling",
] as const;

export const Projects: CollectionConfig = {
  slug: "projects",
  admin: {
    useAsTitle: "clientName",
    defaultColumns: ["clientName", "niche", "publishedAt", "featured", "sortOrder"],
    group: "Content",
  },
  access: {
    read: publicRead,
    create: editorsAndAdmins,
    update: editorsAndAdmins,
    delete: adminOnly,
  },
  fields: [
    { name: "slug", type: "text", required: true, unique: true, index: true },
    { name: "clientName", type: "text", required: true },
    { name: "clientLocation", type: "text" },
    {
      name: "niche",
      type: "select",
      required: true,
      options: NICHES.map((value) => ({ label: value, value })),
    },
    { name: "tagline", type: "text", required: true },
    { name: "summary", type: "richText", required: true },
    { name: "caseStudy", type: "richText", required: true },
    { name: "oldUrl", type: "text", required: true },
    { name: "newUrl", type: "text", required: true },
    { name: "oldRepo", type: "text" },
    { name: "newRepo", type: "text" },
    { name: "metricsBefore", type: "json", required: true },
    { name: "metricsAfter", type: "json", required: true },
    { name: "conversionLift", type: "text" },
    { name: "keyFeatures", type: "json", required: true, defaultValue: [] },
    { name: "techStack", type: "json", required: true, defaultValue: [] },
    {
      name: "featuredImage",
      type: "relationship",
      relationTo: "media",
    },
    {
      name: "testimonial",
      type: "relationship",
      relationTo: "testimonials",
    },
    { name: "publishedAt", type: "date" },
    { name: "featured", type: "checkbox", defaultValue: false },
    { name: "sortOrder", type: "number", defaultValue: 0 },
  ],
  hooks: {
    afterChange: [
      ({ doc }) => {
        revalidateTag("projects", "max");
        if (typeof doc.slug === "string") {
          revalidateTag(`project:${doc.slug}`, "max");
        }
      },
      projectAfterChangeIngest,
    ],
  },
  timestamps: true,
};
