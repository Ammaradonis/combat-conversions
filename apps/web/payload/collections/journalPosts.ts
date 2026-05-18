import type { CollectionConfig } from "payload";

import { adminOnly, editorsAndAdmins, publicRead } from "../access";
import { journalAfterChangeIngest } from "../hooks/rag-ingest";

export const JournalPosts: CollectionConfig = {
  slug: "journal-posts",
  dbName: "journal_posts",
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
    { name: "excerpt", type: "textarea" },
    { name: "body", type: "richText", required: true },
    { name: "coverImage", type: "relationship", relationTo: "media" },
    { name: "tags", type: "json", defaultValue: [] },
    { name: "publishedAt", type: "date" },
    { name: "readingMinutes", type: "number", defaultValue: 5 },
  ],
  hooks: {
    afterChange: [journalAfterChangeIngest],
  },
  timestamps: true,
};
