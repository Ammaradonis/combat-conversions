import type { CollectionConfig } from "payload";

import { adminOnly, editorsAndAdmins, leadViewers } from "../access";

export const Pipelines: CollectionConfig = {
  slug: "pipelines",
  admin: { useAsTitle: "name", group: "CRM" },
  access: {
    read: leadViewers,
    create: editorsAndAdmins,
    update: editorsAndAdmins,
    delete: adminOnly,
  },
  fields: [
    { name: "slug", type: "text", required: true, unique: true },
    { name: "name", type: "text", required: true },
    { name: "description", type: "textarea" },
    { name: "isActive", type: "checkbox", defaultValue: true },
  ],
};

export const PipelineStages: CollectionConfig = {
  slug: "pipeline-stages",
  dbName: "pipeline_stages",
  admin: { useAsTitle: "name", group: "CRM", defaultColumns: ["name", "pipeline", "sortOrder"] },
  access: {
    read: leadViewers,
    create: editorsAndAdmins,
    update: editorsAndAdmins,
    delete: adminOnly,
  },
  fields: [
    { name: "pipeline", type: "relationship", relationTo: "pipelines", required: true },
    { name: "name", type: "text", required: true },
    { name: "sortOrder", type: "number", defaultValue: 0 },
    { name: "probability", type: "number", defaultValue: 0, min: 0, max: 100 },
    { name: "isClosed", type: "checkbox", defaultValue: false },
    { name: "isWon", type: "checkbox", defaultValue: false },
  ],
};
