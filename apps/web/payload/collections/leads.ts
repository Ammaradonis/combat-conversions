import type { CollectionConfig } from "payload";

import { adminOnly, leadViewers } from "../access";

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

export const Leads: CollectionConfig = {
  slug: "leads",
  admin: {
    useAsTitle: "email",
    defaultColumns: ["email", "name", "score", "status", "source", "createdAt"],
    group: "CRM",
  },
  access: {
    read: leadViewers,
    create: leadViewers,
    update: leadViewers,
    delete: adminOnly,
  },
  fields: [
    { name: "email", type: "email", required: true, index: true },
    { name: "name", type: "text" },
    { name: "phone", type: "text" },
    { name: "academyName", type: "text" },
    { name: "currentSiteUrl", type: "text" },
    {
      name: "niche",
      type: "select",
      options: NICHES.map((value) => ({ label: value, value })),
    },
    { name: "monthlyRevenueRange", type: "text" },
    { name: "message", type: "textarea" },
    { name: "source", type: "text", required: true },
    { name: "referrer", type: "text" },
    { name: "utmSource", type: "text" },
    { name: "utmMedium", type: "text" },
    { name: "utmCampaign", type: "text" },
    { name: "utmTerm", type: "text" },
    { name: "utmContent", type: "text" },
    { name: "country", type: "text" },
    { name: "region", type: "text" },
    { name: "city", type: "text" },
    { name: "score", type: "number", defaultValue: 0 },
    {
      name: "status",
      type: "select",
      defaultValue: "new",
      options: [
        { label: "New", value: "new" },
        { label: "Contacted", value: "contacted" },
        { label: "Qualified", value: "qualified" },
        { label: "Proposal", value: "proposal" },
        { label: "Won", value: "won" },
        { label: "Lost", value: "lost" },
        { label: "Archived", value: "archived" },
      ],
    },
    { name: "ownerEmail", type: "email" },
    { name: "consentMarketing", type: "checkbox", defaultValue: false },
    { name: "lastTouchedAt", type: "date" },
  ],
  hooks: {
    afterChange: [
      async ({ doc, operation, req }) => {
        await req.payload.create({
          collection: "activities",
          data: {
            lead: doc.id,
            type: operation === "create" ? "form_submit" : "status_changed",
            data: {
              status: doc.status,
              score: doc.score,
              source: doc.source,
            },
            actorEmail: req.user?.email,
          },
          overrideAccess: true,
          req,
        });
      },
    ],
  },
  timestamps: true,
};
