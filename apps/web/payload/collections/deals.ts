import type { CollectionConfig } from "payload";

import { adminOnly, leadViewers } from "../access";

export const Deals: CollectionConfig = {
  slug: "deals",
  admin: {
    useAsTitle: "title",
    defaultColumns: ["title", "lead", "stage", "amountCents", "status"],
    group: "CRM",
  },
  access: {
    read: leadViewers,
    create: leadViewers,
    update: leadViewers,
    delete: adminOnly,
  },
  fields: [
    { name: "lead", type: "relationship", relationTo: "leads", required: true },
    { name: "pipeline", type: "relationship", relationTo: "pipelines", required: true },
    { name: "stage", type: "relationship", relationTo: "pipeline-stages", required: true },
    { name: "title", type: "text", required: true },
    { name: "amountCents", type: "number", defaultValue: 0 },
    { name: "currency", type: "text", defaultValue: "USD" },
    { name: "expectedCloseDate", type: "date" },
    {
      name: "status",
      type: "select",
      defaultValue: "open",
      options: [
        { label: "Open", value: "open" },
        { label: "Won", value: "won" },
        { label: "Lost", value: "lost" },
      ],
    },
    { name: "closedAt", type: "date" },
    { name: "closedReason", type: "text" },
  ],
  timestamps: true,
};
