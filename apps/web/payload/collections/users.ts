import type { Access, CollectionConfig, PayloadRequest } from "payload";

type RoleUser = {
  role?: string | null;
};

const isAdminUser = (req: PayloadRequest) =>
  (req.user as RoleUser | undefined)?.role === "admin";

const canAccessAdmin = ({ req }: { req: PayloadRequest }) => isAdminUser(req);

const canManageUser: Access = ({ req }) => isAdminUser(req);

const canCreateUser: Access = async ({ req }) => {
  if (isAdminUser(req)) {
    return true;
  }

  const { totalDocs } = await req.payload.count({
    collection: "users",
    overrideAccess: true,
    req,
  });

  return totalDocs === 0;
};

export const Users: CollectionConfig = {
  slug: "users",
  auth: {
    tokenExpiration: 60 * 60 * 24 * 7,
    cookies: {
      sameSite: "Lax",
      secure: process.env.NODE_ENV === "production",
    },
    maxLoginAttempts: 5,
    lockTime: 30 * 60 * 1000,
  },
  admin: {
    useAsTitle: "email",
    defaultColumns: ["email", "role", "createdAt"],
  },
  access: {
    admin: canAccessAdmin,
    read: ({ req }) => Boolean(req.user),
    create: canCreateUser,
    update: canManageUser,
    delete: canManageUser,
  },
  fields: [
    {
      name: "name",
      type: "text",
    },
    {
      name: "role",
      type: "select",
      required: true,
      defaultValue: "admin",
      options: [
        { label: "Admin", value: "admin" },
        { label: "Editor", value: "editor" },
        { label: "Lead viewer", value: "lead-viewer" },
      ],
    },
    {
      name: "timeZone",
      type: "text",
      defaultValue: "America/Los_Angeles",
    },
  ],
  timestamps: true,
};
