import type { CollectionConfig } from "payload";

import { adminOnly, editorsAndAdmins, publicRead } from "../access";

export const EventTypes: CollectionConfig = {
  slug: "event-types",
  dbName: "event_types",
  admin: {
    useAsTitle: "name",
    defaultColumns: ["name", "slug", "durationMinutes", "kind", "isActive"],
    group: "Booking",
  },
  access: {
    read: publicRead,
    create: editorsAndAdmins,
    update: editorsAndAdmins,
    delete: adminOnly,
  },
  fields: [
    { name: "provider", type: "relationship", relationTo: "providers", required: true },
    { name: "slug", type: "text", required: true },
    { name: "name", type: "text", required: true },
    { name: "description", type: "textarea" },
    { name: "durationMinutes", type: "number", required: true },
    { name: "bufferBeforeMinutes", type: "number", defaultValue: 0 },
    { name: "bufferAfterMinutes", type: "number", defaultValue: 0 },
    { name: "minNoticeMinutes", type: "number", defaultValue: 60 },
    { name: "maxFutureDays", type: "number", defaultValue: 60 },
    { name: "color", type: "text", defaultValue: "#1A57FF" },
    {
      name: "kind",
      type: "select",
      required: true,
      defaultValue: "one_on_one",
      options: [
        { label: "One-on-one", value: "one_on_one" },
        { label: "Group", value: "group" },
        { label: "Recurring series", value: "recurring_series" },
      ],
    },
    { name: "maxAttendees", type: "number" },
    { name: "depositCents", type: "number", defaultValue: 0 },
    { name: "isActive", type: "checkbox", defaultValue: true },
  ],
  timestamps: true,
};
