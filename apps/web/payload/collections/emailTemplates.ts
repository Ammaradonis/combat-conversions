import type { CollectionConfig } from "payload";

import { adminOnly, editorsAndAdmins, leadViewers } from "../access";

export const EmailTemplates: CollectionConfig = {
  slug: "email-templates",
  dbName: "email_templates",
  admin: {
    useAsTitle: "name",
    defaultColumns: ["name", "slug", "subject", "isActive"],
    group: "CRM · Email",
  },
  access: {
    read: leadViewers,
    create: editorsAndAdmins,
    update: editorsAndAdmins,
    delete: adminOnly,
  },
  fields: [
    { name: "slug", type: "text", required: true, unique: true },
    { name: "name", type: "text", required: true },
    { name: "subject", type: "text", required: true },
    { name: "previewText", type: "text" },
    { name: "bodyHtml", type: "code", admin: { language: "html" }, required: true },
    { name: "bodyText", type: "textarea", required: true },
    { name: "variables", type: "json", defaultValue: [] },
    { name: "isActive", type: "checkbox", defaultValue: true },
  ],
  timestamps: true,
};
