import type { CollectionConfig } from "payload";

import { adminOnly, editorsAndAdmins, leadViewers } from "../access";

const sequenceEditors = {
  read: leadViewers,
  create: editorsAndAdmins,
  update: editorsAndAdmins,
  delete: adminOnly,
};

const runtimeReadOnly = {
  read: leadViewers,
  create: () => false,
  update: () => false,
  delete: adminOnly,
};

export const Sequences: CollectionConfig = {
  slug: "sequences",
  admin: {
    useAsTitle: "name",
    defaultColumns: ["name", "isActive", "updatedAt"],
    group: "CRM · Automation",
  },
  access: sequenceEditors,
  fields: [
    { name: "name", type: "text", required: true },
    { name: "description", type: "textarea" },
    { name: "isActive", type: "checkbox", defaultValue: true },
    { name: "owner", type: "relationship", relationTo: "users" },
  ],
  timestamps: true,
};

export const SequenceNodes: CollectionConfig = {
  slug: "sequence-nodes",
  dbName: "sequence_nodes",
  admin: {
    useAsTitle: "label",
    defaultColumns: ["sequence", "kind", "label"],
    group: "CRM · Automation",
  },
  access: sequenceEditors,
  fields: [
    { name: "sequence", type: "relationship", relationTo: "sequences", required: true },
    {
      name: "kind",
      type: "select",
      required: true,
      options: [
        { label: "Trigger", value: "trigger" },
        { label: "Wait", value: "wait" },
        { label: "Condition", value: "condition" },
        { label: "Action", value: "action" },
        { label: "Branch", value: "branch" },
      ],
    },
    { name: "label", type: "text" },
    { name: "config", type: "json", defaultValue: {} },
    { name: "position", type: "json", defaultValue: { x: 0, y: 0 } },
  ],
  timestamps: true,
};

export const SequenceEdges: CollectionConfig = {
  slug: "sequence-edges",
  dbName: "sequence_edges",
  admin: {
    useAsTitle: "branchLabel",
    defaultColumns: ["sequence", "fromNode", "toNode", "branchLabel"],
    group: "CRM · Automation",
  },
  access: sequenceEditors,
  fields: [
    { name: "sequence", type: "relationship", relationTo: "sequences", required: true },
    { name: "fromNode", type: "relationship", relationTo: "sequence-nodes", required: true },
    { name: "toNode", type: "relationship", relationTo: "sequence-nodes", required: true },
    {
      name: "branchLabel",
      type: "select",
      options: [
        { label: "Default", value: "default" },
        { label: "Yes", value: "yes" },
        { label: "No", value: "no" },
        { label: "A", value: "a" },
        { label: "B", value: "b" },
      ],
    },
  ],
  timestamps: true,
};

export const SequenceRuns: CollectionConfig = {
  slug: "sequence-runs",
  dbName: "sequence_runs",
  admin: {
    useAsTitle: "id",
    defaultColumns: ["sequence", "lead", "status", "lastStepAt"],
    group: "CRM · Automation",
  },
  access: {
    read: leadViewers,
    create: () => false,
    update: editorsAndAdmins,
    delete: adminOnly,
  },
  fields: [
    { name: "sequence", type: "relationship", relationTo: "sequences", required: true },
    { name: "lead", type: "relationship", relationTo: "leads", required: true },
    { name: "currentNode", type: "relationship", relationTo: "sequence-nodes" },
    {
      name: "status",
      type: "select",
      defaultValue: "running",
      options: [
        { label: "Running", value: "running" },
        { label: "Paused", value: "paused" },
        { label: "Completed", value: "completed" },
        { label: "Errored", value: "errored" },
      ],
    },
    { name: "startedAt", type: "date" },
    { name: "lastStepAt", type: "date" },
    { name: "error", type: "textarea" },
  ],
  timestamps: false,
};

export const SequenceStepLogs: CollectionConfig = {
  slug: "sequence-step-logs",
  dbName: "sequence_step_logs",
  admin: {
    useAsTitle: "status",
    defaultColumns: ["run", "node", "attempt", "status", "createdAt"],
    group: "CRM · Automation",
  },
  access: runtimeReadOnly,
  fields: [
    { name: "run", type: "relationship", relationTo: "sequence-runs", required: true },
    { name: "node", type: "relationship", relationTo: "sequence-nodes", required: true },
    { name: "attempt", type: "number", defaultValue: 1 },
    { name: "status", type: "text", required: true },
    { name: "output", type: "json" },
    { name: "error", type: "textarea" },
  ],
  timestamps: true,
};

export const NextBestActionFeedback: CollectionConfig = {
  slug: "nba-feedback",
  dbName: "nba_feedback",
  admin: {
    useAsTitle: "action",
    defaultColumns: ["lead", "action", "decision", "createdAt"],
    group: "CRM · AI",
  },
  access: runtimeReadOnly,
  fields: [
    { name: "lead", type: "relationship", relationTo: "leads", required: true },
    {
      name: "action",
      type: "select",
      required: true,
      options: [
        { label: "Send email", value: "send_email" },
        { label: "Send SMS", value: "send_sms" },
        { label: "Enroll in sequence", value: "enroll_in_sequence" },
        { label: "Book call", value: "book_call" },
        { label: "Send audit link", value: "send_audit_link" },
        { label: "Wait", value: "wait" },
        { label: "Mark lost", value: "mark_lost" },
      ],
    },
    {
      name: "decision",
      type: "select",
      required: true,
      options: [
        { label: "Do it", value: "do_it" },
        { label: "Edit first", value: "edit_first" },
        { label: "Dismiss", value: "dismiss" },
      ],
    },
    { name: "suggestion", type: "json", required: true },
    { name: "reason", type: "textarea" },
  ],
  timestamps: true,
};
