import type { CollectionConfig } from "payload";

import { adminOnly, leadViewers } from "../access";

export const ChatMessages: CollectionConfig = {
  slug: "chat-messages",
  dbName: "chat_messages",
  admin: {
    useAsTitle: "conversationId",
    defaultColumns: ["conversationId", "role", "lead", "createdAt"],
    group: "AI",
  },
  access: {
    read: leadViewers,
    create: () => false,
    update: () => false,
    delete: adminOnly,
  },
  fields: [
    { name: "conversationId", type: "text", required: true, index: true },
    { name: "lead", type: "relationship", relationTo: "leads" },
    {
      name: "role",
      type: "select",
      required: true,
      options: [
        { label: "System", value: "system" },
        { label: "User", value: "user" },
        { label: "Assistant", value: "assistant" },
        { label: "Tool", value: "tool" },
      ],
    },
    { name: "body", type: "textarea", required: true },
    {
      name: "inputModality",
      type: "select",
      defaultValue: "text",
      options: [
        { label: "Text", value: "text" },
        { label: "Voice", value: "voice" },
      ],
    },
    { name: "metadata", type: "json" },
  ],
  timestamps: true,
};
