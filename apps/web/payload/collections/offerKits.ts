// PLAN.md §7.13 — Offer Experiment Kits (CIE-29). The schema also lives in
// conversionIntelligence.ts as a generic collection; this version surfaces an
// authoring-friendly admin UI for Payload editors.

import type { CollectionConfig } from "payload";

import { adminOnly, editorsAndAdmins } from "../access";

export const OfferKits: CollectionConfig = {
  slug: "offer-experiment-kits-admin",
  dbName: "offer_experiment_kits_admin_view",
  admin: {
    useAsTitle: "name",
    defaultColumns: ["slug", "name", "status", "crmTag", "successMetric"],
    group: "Experimentation",
  },
  access: {
    read: editorsAndAdmins,
    create: editorsAndAdmins,
    update: editorsAndAdmins,
    delete: adminOnly,
  },
  fields: [
    { name: "slug", type: "text", required: true, unique: true },
    { name: "name", type: "text", required: true },
    { name: "heroCopy", type: "json", required: true },
    { name: "ctaCopy", type: "text", required: true },
    { name: "auditPromptFrame", type: "textarea", required: true },
    { name: "emailFollowupTemplateId", type: "text" },
    { name: "crmTag", type: "text", required: true },
    { name: "successMetric", type: "text", required: true },
    {
      name: "status",
      type: "select",
      required: true,
      defaultValue: "draft",
      options: [
        { label: "Draft", value: "draft" },
        { label: "Active", value: "active" },
        { label: "Paused", value: "paused" },
        { label: "Archived", value: "archived" },
      ],
    },
    { name: "audience", type: "text", admin: { description: "Targeting note for the founder." } },
  ],
  timestamps: true,
};
