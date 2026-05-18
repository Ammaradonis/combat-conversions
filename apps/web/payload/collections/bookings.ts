import { adminOnly, editorsAndAdmins } from "../access";

import type { CollectionConfig } from "payload";

// Bookings are read-only in the admin (no create from the panel) so the
// exclusion-constraint flow is always exercised via the Server Action that
// owns insert + idempotency. Admin can still view, cancel, and reschedule.
export const Bookings: CollectionConfig = {
  slug: "bookings",
  admin: {
    useAsTitle: "customerName",
    defaultColumns: ["customerName", "customerEmail", "startTs", "status"],
    group: "Booking",
  },
  access: {
    read: editorsAndAdmins,
    create: () => false,
    update: editorsAndAdmins,
    delete: adminOnly,
  },
  fields: [
    { name: "provider", type: "relationship", relationTo: "providers", required: true },
    { name: "eventType", type: "relationship", relationTo: "event-types", required: true },
    { name: "customerName", type: "text", required: true },
    { name: "customerEmail", type: "email", required: true },
    { name: "customerPhone", type: "text" },
    { name: "customerTimezone", type: "text", required: true },
    { name: "publicToken", type: "text", required: true, unique: true },
    { name: "startTs", type: "date", required: true },
    { name: "endTs", type: "date", required: true },
    {
      name: "status",
      type: "select",
      required: true,
      defaultValue: "confirmed",
      options: [
        { label: "Holding", value: "holding" },
        { label: "Pending", value: "pending" },
        { label: "Confirmed", value: "confirmed" },
        { label: "Cancelled", value: "cancelled" },
        { label: "No show", value: "no_show" },
      ],
    },
    { name: "holdExpiresAt", type: "date" },
    { name: "meta", type: "json" },
    { name: "version", type: "number", defaultValue: 0 },
  ],
  timestamps: true,
};
