import type { CollectionConfig } from "payload";

import { adminOnly, editorsAndAdmins } from "../access";

export const AvailabilityRules: CollectionConfig = {
  slug: "availability-rules",
  dbName: "availability_rules",
  admin: {
    useAsTitle: "id",
    defaultColumns: ["provider", "dayOfWeek", "startTime", "endTime", "timeZone"],
    group: "Booking",
  },
  access: {
    read: editorsAndAdmins,
    create: editorsAndAdmins,
    update: editorsAndAdmins,
    delete: adminOnly,
  },
  fields: [
    { name: "provider", type: "relationship", relationTo: "providers", required: true },
    { name: "eventType", type: "relationship", relationTo: "event-types" },
    {
      name: "dayOfWeek",
      type: "number",
      required: true,
      min: 0,
      max: 6,
      admin: { description: "0 = Sunday … 6 = Saturday" },
    },
    { name: "startTime", type: "text", required: true, admin: { description: "HH:MM (24h)" } },
    { name: "endTime", type: "text", required: true, admin: { description: "HH:MM (24h)" } },
    { name: "timeZone", type: "text", required: true },
    { name: "validFrom", type: "date" },
    { name: "validUntil", type: "date" },
  ],
};

export const AvailabilityOverrides: CollectionConfig = {
  slug: "availability-overrides",
  dbName: "availability_overrides",
  admin: {
    useAsTitle: "id",
    defaultColumns: ["provider", "kind", "startTs", "endTs", "reason"],
    group: "Booking",
  },
  access: {
    read: editorsAndAdmins,
    create: editorsAndAdmins,
    update: editorsAndAdmins,
    delete: adminOnly,
  },
  fields: [
    { name: "provider", type: "relationship", relationTo: "providers", required: true },
    { name: "eventType", type: "relationship", relationTo: "event-types" },
    { name: "startTs", type: "date", required: true },
    { name: "endTs", type: "date", required: true },
    {
      name: "kind",
      type: "select",
      required: true,
      options: [
        { label: "Open (extra slots)", value: "open" },
        { label: "Closed (blackout)", value: "closed" },
      ],
    },
    { name: "reason", type: "text" },
  ],
};
