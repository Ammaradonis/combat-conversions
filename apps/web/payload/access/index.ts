// Shared Payload access helpers. Phase 2 keeps the policies coarse —
// Phase 5 expands lead-related access for the lead-viewer role.

import type { Access, PayloadRequest } from "payload";

type RoleUser = {
  role?: string | null;
};

const roleFor = (req: PayloadRequest) => (req.user as RoleUser | undefined)?.role;

export const isAdminUser = (req: PayloadRequest) => roleFor(req) === "admin";
export const isEditorOrAdmin = (req: PayloadRequest) =>
  roleFor(req) === "admin" || roleFor(req) === "editor";
export const canViewLeads = (req: PayloadRequest) =>
  roleFor(req) === "admin" || roleFor(req) === "lead-viewer";

export const adminOnly: Access = ({ req }) => isAdminUser(req);
export const editorsAndAdmins: Access = ({ req }) => isEditorOrAdmin(req);
export const leadViewers: Access = ({ req }) => canViewLeads(req);
export const publicRead: Access = () => true;
export const denyAll: Access = () => false;
