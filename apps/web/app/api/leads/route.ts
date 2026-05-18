import { NextResponse, type NextRequest } from "next/server";

import { submitLead } from "@/lib/crm/leads";

export async function POST(request: NextRequest) {
  const payload = await request.json();
  try {
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
    const lead = await submitLead(payload, ip ? { ip } : {});
    return NextResponse.json({ lead: { id: lead.id, score: lead.score, status: lead.status } }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "lead_submit_failed";
    if (message === "rate_limited") {
      return NextResponse.json({ error: "rate_limited" }, { status: 429 });
    }
    if (message === "turnstile_failed") {
      return NextResponse.json({ error: "turnstile_failed" }, { status: 403 });
    }
    return NextResponse.json({ error: "lead_submit_failed" }, { status: 400 });
  }
}
