import type { CollectionConfig } from "payload";

import { adminOnly, editorsAndAdmins } from "../access";

export const AuditRequests: CollectionConfig = {
  slug: "audit-requests",
  dbName: "audit_requests",
  admin: {
    useAsTitle: "url",
    defaultColumns: ["url", "status", "leadCaptured", "createdAt"],
    group: "AI",
  },
  access: {
    read: editorsAndAdmins,
    create: () => false,
    update: () => false,
    delete: adminOnly,
  },
  fields: [
    { name: "url", type: "text", required: true },
    { name: "urlHash", type: "text", required: true },
    { name: "email", type: "email" },
    { name: "leadId", type: "text" },
    {
      name: "status",
      type: "select",
      defaultValue: "queued",
      options: [
        { label: "Queued", value: "queued" },
        { label: "Running", value: "running" },
        { label: "Succeeded", value: "succeeded" },
        { label: "Failed", value: "failed" },
      ],
    },
    { name: "lighthouseJson", type: "json" },
    { name: "desktopScreenshotUrl", type: "text" },
    { name: "mobileScreenshotUrl", type: "text" },
    { name: "aiSummary", type: "json" },
    { name: "mockupImageUrl", type: "text" },
    { name: "leadCaptured", type: "checkbox", defaultValue: false },
    { name: "error", type: "textarea" },
    { name: "completedAt", type: "date" },
  ],
  timestamps: true,
};
