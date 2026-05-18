import type { CollectionConfig } from "payload";

import { adminOnly, leadViewers } from "../access";

export const EmailThreads: CollectionConfig = {
  slug: "email-threads",
  dbName: "email_threads",
  admin: {
    useAsTitle: "subject",
    defaultColumns: ["subject", "lead", "lastMessageAt"],
    group: "CRM · Email",
  },
  access: {
    read: leadViewers,
    create: () => false,
    update: leadViewers,
    delete: adminOnly,
  },
  fields: [
    { name: "lead", type: "relationship", relationTo: "leads", required: true },
    { name: "subject", type: "text", required: true },
    { name: "aiSummary", type: "json" },
    { name: "lastMessageAt", type: "date" },
  ],
  timestamps: true,
};

export const EmailMessages: CollectionConfig = {
  slug: "email-messages",
  dbName: "email_messages",
  admin: {
    useAsTitle: "subject",
    defaultColumns: ["thread", "direction", "fromAddress", "toAddress", "createdAt"],
    group: "CRM · Email",
  },
  access: {
    read: leadViewers,
    create: () => false,
    update: () => false,
    delete: adminOnly,
  },
  fields: [
    { name: "thread", type: "relationship", relationTo: "email-threads", required: true },
    {
      name: "direction",
      type: "select",
      required: true,
      options: [
        { label: "Inbound", value: "inbound" },
        { label: "Outbound", value: "outbound" },
      ],
    },
    { name: "fromAddress", type: "text", required: true },
    { name: "toAddress", type: "text", required: true },
    { name: "subject", type: "text" },
    { name: "body", type: "textarea", required: true },
    { name: "bodyHtml", type: "code", admin: { language: "html" } },
    { name: "messageId", type: "text", unique: true },
    { name: "inReplyTo", type: "text" },
    { name: "openedAt", type: "date" },
    { name: "clickedAt", type: "date" },
  ],
  timestamps: true,
};

export const SmsThreads: CollectionConfig = {
  slug: "sms-threads",
  dbName: "sms_threads",
  admin: { useAsTitle: "phone", group: "CRM · SMS" },
  access: {
    read: leadViewers,
    create: () => false,
    update: leadViewers,
    delete: adminOnly,
  },
  fields: [
    { name: "lead", type: "relationship", relationTo: "leads", required: true },
    { name: "phone", type: "text", required: true },
    { name: "lastMessageAt", type: "date" },
  ],
  timestamps: true,
};

export const SmsMessages: CollectionConfig = {
  slug: "sms-messages",
  dbName: "sms_messages",
  admin: { useAsTitle: "id", group: "CRM · SMS" },
  access: {
    read: leadViewers,
    create: () => false,
    update: () => false,
    delete: adminOnly,
  },
  fields: [
    { name: "thread", type: "relationship", relationTo: "sms-threads", required: true },
    {
      name: "direction",
      type: "select",
      required: true,
      options: [
        { label: "Inbound", value: "inbound" },
        { label: "Outbound", value: "outbound" },
      ],
    },
    { name: "body", type: "textarea", required: true },
    { name: "providerMessageId", type: "text" },
    { name: "deliveredAt", type: "date" },
    { name: "failedAt", type: "date" },
  ],
  timestamps: true,
};
