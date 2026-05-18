import type { CollectionConfig } from "payload";

import { adminOnly, editorsAndAdmins, publicRead } from "../access";

export const Media: CollectionConfig = {
  slug: "media",
  admin: { group: "Content" },
  access: {
    read: publicRead,
    create: editorsAndAdmins,
    update: editorsAndAdmins,
    delete: adminOnly,
  },
  upload: {
    // The Cloudflare R2 storage adapter is wired in payload.config.ts. Phase 2
    // ships the relationship surface; the production R2 binding follows the
    // first deploy.
    staticDir: "media",
    mimeTypes: ["image/*", "application/pdf", "video/*"],
  },
  fields: [
    { name: "alt", type: "text" },
    { name: "blurhash", type: "text" },
  ],
};
