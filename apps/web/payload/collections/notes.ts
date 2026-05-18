import type { CollectionConfig } from "payload";

import { adminOnly, leadViewers } from "../access";

export const Notes: CollectionConfig = {
  slug: "notes",
  admin: { useAsTitle: "id", group: "CRM" },
  access: {
    read: leadViewers,
    create: leadViewers,
    update: leadViewers,
    delete: adminOnly,
  },
  fields: [
    { name: "lead", type: "relationship", relationTo: "leads" },
    { name: "deal", type: "relationship", relationTo: "deals" },
    { name: "body", type: "textarea", required: true },
    { name: "authorEmail", type: "email" },
  ],
  timestamps: true,
};
