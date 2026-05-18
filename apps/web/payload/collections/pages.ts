import type { CollectionConfig } from "payload";

import { adminOnly, editorsAndAdmins, publicRead } from "../access";
import { pageAfterChangeIngest } from "../hooks/rag-ingest";

export const Pages: CollectionConfig = {
  slug: "pages",
  admin: { useAsTitle: "title", group: "Content" },
  access: {
    read: publicRead,
    create: editorsAndAdmins,
    update: editorsAndAdmins,
    delete: adminOnly,
  },
  fields: [
    { name: "slug", type: "text", required: true, unique: true },
    { name: "title", type: "text", required: true },
    { name: "body", type: "richText", required: true },
    { name: "seoTitle", type: "text" },
    { name: "seoDescription", type: "textarea" },
    { name: "publishedAt", type: "date" },
  ],
  hooks: {
    afterChange: [pageAfterChangeIngest],
  },
  timestamps: true,
};
