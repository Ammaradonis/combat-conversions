import type { CollectionConfig } from "payload";

import { adminOnly, leadViewers } from "../access";

export const Tasks: CollectionConfig = {
  slug: "tasks",
  admin: {
    useAsTitle: "title",
    defaultColumns: ["title", "status", "dueAt", "lead", "assigneeEmail"],
    group: "CRM",
  },
  access: {
    read: leadViewers,
    create: leadViewers,
    update: leadViewers,
    delete: adminOnly,
  },
  fields: [
    { name: "lead", type: "relationship", relationTo: "leads" },
    { name: "deal", type: "relationship", relationTo: "deals" },
    { name: "title", type: "text", required: true },
    { name: "description", type: "textarea" },
    { name: "dueAt", type: "date" },
    {
      name: "status",
      type: "select",
      defaultValue: "open",
      options: [
        { label: "Open", value: "open" },
        { label: "In progress", value: "in_progress" },
        { label: "Done", value: "done" },
        { label: "Cancelled", value: "cancelled" },
      ],
    },
    { name: "assigneeEmail", type: "email" },
    { name: "completedAt", type: "date" },
  ],
  timestamps: true,
};
