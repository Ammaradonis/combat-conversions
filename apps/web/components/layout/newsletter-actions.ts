"use server";

import { z } from "zod";

import { submitLead } from "@/lib/crm/leads";

const newsletterSchema = z.object({
  email: z.string().email(),
  name: z.string().trim().max(120).optional(),
  consentMarketing: z.coerce.boolean().default(true),
});

export async function createFooterNewsletterLead(formData: FormData) {
  const parsed = newsletterSchema.safeParse({
    email: formData.get("email"),
    name: formData.get("name") || undefined,
    consentMarketing: formData.get("consentMarketing") ?? true,
  });

  if (!parsed.success) {
    return;
  }

  await submitLead({
    email: parsed.data.email,
    ...(parsed.data.name ? { name: parsed.data.name } : {}),
    source: "footer-newsletter",
    consentMarketing: parsed.data.consentMarketing,
    message: "Newsletter signup from marketing footer.",
  });
}
