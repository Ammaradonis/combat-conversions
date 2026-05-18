// `@cc/crm-core` — headless CRM logic used by Payload admin pages, public
// lead capture, and workers.

export type LeadStatus =
  | "new"
  | "contacted"
  | "qualified"
  | "proposal"
  | "won"
  | "lost"
  | "archived";

export type Activity = {
  id: string;
  leadId: string;
  type: string;
  data: unknown;
  createdAt: string;
};

export * from "./intent";
export * from "./scoring";
export * from "./sequences";
