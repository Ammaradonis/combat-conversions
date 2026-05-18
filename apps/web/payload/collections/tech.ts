import type { CollectionConfig } from "payload";

import { adminOnly, editorsAndAdmins, publicRead } from "../access";

export const Tech: CollectionConfig = {
  slug: "tech",
  admin: { useAsTitle: "name", group: "Content" },
  access: {
    read: publicRead,
    create: editorsAndAdmins,
    update: editorsAndAdmins,
    delete: adminOnly,
  },
  fields: [
    { name: "slug", type: "text", required: true, unique: true },
    { name: "name", type: "text", required: true },
    { name: "iconUrl", type: "text" },
    { name: "category", type: "text" },
  ],
};
