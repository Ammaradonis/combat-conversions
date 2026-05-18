import { NextResponse } from "next/server";
import { z } from "zod";

import { renderStoredTemplate, sendLeadEmail } from "@/lib/crm/email";

const schema = z.object({
  leadId: z.string().uuid(),
  to: z.string().email(),
  subject: z.string().min(1).optional(),
  body: z.string().min(1).optional(),
  templateSlug: z.string().optional(),
  variables: z.record(z.unknown()).default({}),
});

export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "invalid_payload", details: parsed.error.flatten() }, { status: 400 });
  }

  const rendered = parsed.data.templateSlug
    ? await renderStoredTemplate(parsed.data.templateSlug, parsed.data.variables)
    : {
        subject: parsed.data.subject ?? "Follow-up from Combat Conversions",
        html: `<p>${escapeHtml(parsed.data.body ?? "")}</p>`,
        text: parsed.data.body ?? "",
      };

  const result = await sendLeadEmail({
    leadId: parsed.data.leadId,
    to: parsed.data.to,
    ...rendered,
  });
  return NextResponse.json({ result });
}

function escapeHtml(value: string) {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}
