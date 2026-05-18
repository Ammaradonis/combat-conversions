import type { CollectionConfig } from "payload";

import { adminOnly, leadViewers } from "../access";

// Activities are append-only — written by Server Actions and Payload hooks,
// read by the admin timeline view. Admin UI is read-only for everyone.
export const Activities: CollectionConfig = {
  slug: "activities",
  admin: {
    useAsTitle: "type",
    defaultColumns: ["type", "lead", "createdAt"],
    group: "CRM",
  },
  access: {
    read: leadViewers,
    create: () => false,
    update: () => false,
    delete: adminOnly,
  },
  fields: [
    { name: "lead", type: "relationship", relationTo: "leads" },
    { name: "deal", type: "relationship", relationTo: "deals" },
    {
      name: "type",
      type: "select",
      required: true,
      options: [
        { label: "Page view", value: "page_view" },
        { label: "Comparator drag", value: "comparator_drag" },
        { label: "Audit started", value: "audit_started" },
        { label: "Audit completed", value: "audit_completed" },
        { label: "Booking abandoned", value: "booking_abandoned" },
        { label: "Email sent", value: "email_sent" },
        { label: "Email opened", value: "email_opened" },
        { label: "Email clicked", value: "email_clicked" },
        { label: "Email replied", value: "email_replied" },
        { label: "Form submit", value: "form_submit" },
        { label: "Call booked", value: "call_booked" },
        { label: "SMS sent", value: "sms_sent" },
        { label: "Note added", value: "note_added" },
        { label: "Status changed", value: "status_changed" },
        { label: "Deal stage changed", value: "deal_stage_changed" },
        { label: "Score recalculated", value: "score_recalculated" },
        { label: "Lead belt promoted", value: "lead_belt_promoted" },
        { label: "Lead intelligence refreshed", value: "lead_intelligence_refreshed" },
        { label: "Sequence step", value: "sequence_step" },
        { label: "Session annotation added", value: "session_annotation_added" },
      ],
    },
    { name: "data", type: "json" },
    { name: "actorEmail", type: "email" },
  ],
  timestamps: true,
};
