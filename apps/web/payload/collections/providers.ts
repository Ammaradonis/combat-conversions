import type { CollectionConfig } from "payload";

import { adminOnly, editorsAndAdmins } from "../access";

export const Providers: CollectionConfig = {
  slug: "providers",
  admin: {
    useAsTitle: "displayName",
    defaultColumns: ["displayName", "slug", "email", "isActive"],
    group: "Booking",
  },
  access: {
    read: editorsAndAdmins,
    create: adminOnly,
    update: adminOnly,
    delete: adminOnly,
  },
  fields: [
    { name: "slug", type: "text", required: true, unique: true, index: true },
    { name: "displayName", type: "text", required: true },
    { name: "email", type: "email", required: true },
    { name: "phone", type: "text" },
    {
      name: "defaultTimeZone",
      type: "text",
      required: true,
      defaultValue: "America/Los_Angeles",
      admin: { description: "IANA timezone (e.g. America/Los_Angeles)." },
    },
    { name: "bookingWindowDays", type: "number", required: true, defaultValue: 60 },
    { name: "bufferBeforeMinutes", type: "number", required: true, defaultValue: 0 },
    { name: "bufferAfterMinutes", type: "number", required: true, defaultValue: 15 },
    { name: "isActive", type: "checkbox", defaultValue: true },
  ],
  timestamps: true,
};
