import type { CollectionConfig } from "payload";

import { adminOnly, editorsAndAdmins, publicRead } from "../access";

export const Testimonials: CollectionConfig = {
  slug: "testimonials",
  admin: { useAsTitle: "authorName", group: "Content" },
  access: {
    read: publicRead,
    create: editorsAndAdmins,
    update: editorsAndAdmins,
    delete: adminOnly,
  },
  fields: [
    { name: "authorName", type: "text", required: true },
    { name: "authorRole", type: "text" },
    { name: "academyName", type: "text" },
    { name: "body", type: "textarea", required: true },
    { name: "photoUrl", type: "text" },
    { name: "rating", type: "number", min: 1, max: 5 },
    { name: "publishedAt", type: "date" },
  ],
  timestamps: true,
};
