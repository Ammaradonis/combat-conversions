// PLAN.md §9.5 — Append-only audit log of every Payload write. Read-only
// from the admin UI; mutation happens via a Payload hook (see
// hooks/audit-log.ts) so editors can't tamper with the trail.

import type { CollectionConfig } from "payload";

import { adminOnly } from "../access";

export const AuditLog: CollectionConfig = {
  slug: "audit-log",
  dbName: "audit_log",
  admin: {
    useAsTitle: "operation",
    defaultColumns: ["createdAt", "userEmail", "collection", "operation", "docId"],
    group: "Compliance",
  },
  access: {
    read: adminOnly,
    create: () => false,
    update: () => false,
    delete: () => false,
  },
  fields: [
    { name: "userId", type: "text" },
    { name: "userEmail", type: "text" },
    { name: "collection", type: "text", required: true, index: true },
    {
      name: "operation",
      type: "select",
      required: true,
      options: [
        { label: "create", value: "create" },
        { label: "update", value: "update" },
        { label: "delete", value: "delete" },
        { label: "login", value: "login" },
        { label: "lockout", value: "lockout" },
        { label: "totp_verify", value: "totp_verify" },
      ],
    },
    { name: "docId", type: "text" },
    { name: "ip", type: "text" },
    { name: "userAgent", type: "text" },
    { name: "diff", type: "json" },
  ],
  timestamps: true,
};
