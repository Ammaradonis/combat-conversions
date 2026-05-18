// PLAN.md §9.5 — Append-only audit logger. Attached to Payload's global
// `afterChange` + `afterDelete` config so every collection write surfaces in
// `audit_log`. The hook fails open (logs the error) to keep editor flows
// unblocked if the audit table is unreachable.

import type { CollectionAfterChangeHook, CollectionAfterDeleteHook, Payload } from "payload";

import { logger } from "@/lib/logger";

type Operation = "create" | "update" | "delete";

async function writeEntry(
  payload: Payload,
  args: {
    operation: Operation;
    collection: string;
    docId: string | undefined;
    user?: { id?: string; email?: string } | undefined;
    req?: { ip?: string; headers?: { get?: (name: string) => string | null } } | undefined;
    diff?: unknown;
  },
) {
  try {
    await payload.create({
      collection: "audit-log",
      data: {
        operation: args.operation,
        collection: args.collection,
        docId: args.docId ?? "",
        userId: args.user?.id ?? "",
        userEmail: args.user?.email ?? "",
        ip: args.req?.ip ?? "",
        userAgent: args.req?.headers?.get?.("user-agent") ?? "",
        diff: args.diff ?? null,
      },
    });
  } catch (error) {
    logger.warn("[audit-log] write failed", {
      collection: args.collection,
      error: error instanceof Error ? error.message : String(error),
    });
  }
}

export const auditAfterChangeHook: CollectionAfterChangeHook = async ({ doc, req, collection, operation, previousDoc }) => {
  if (collection.slug === "audit-log") return doc;
  await writeEntry(req.payload, {
    operation: operation === "create" ? "create" : "update",
    collection: collection.slug,
    docId: typeof doc?.id === "string" || typeof doc?.id === "number" ? String(doc.id) : undefined,
    user: req.user ? { id: String(req.user.id ?? ""), email: req.user.email ?? "" } : undefined,
    req: req as never,
    diff: operation === "update" ? { previousDoc, doc } : doc,
  });
  return doc;
};

export const auditAfterDeleteHook: CollectionAfterDeleteHook = async ({ doc, req, collection, id }) => {
  if (collection.slug === "audit-log") return;
  await writeEntry(req.payload, {
    operation: "delete",
    collection: collection.slug,
    docId: String(id),
    user: req.user ? { id: String(req.user.id ?? ""), email: req.user.email ?? "" } : undefined,
    req: req as never,
    diff: doc,
  });
};
