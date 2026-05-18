import { eq } from "drizzle-orm";

import { db } from "@cc/db/client";
import { activities, leadEnrichmentRuns, leadIntelligence, leads } from "@cc/db/schema";

export async function refreshLeadIntelligence(leadId: string, trigger: "created" | "nightly" | "pre_call" | "manual" = "manual") {
  const leadRows = await db.select().from(leads).where(eq(leads.id, leadId)).limit(1);
  const lead = leadRows[0];
  if (!lead) throw new Error("lead_not_found");

  const runRows = await db
    .insert(leadEnrichmentRuns)
    .values({ leadId, trigger, status: "running" })
    .returning();
  const run = runRows[0];

  const findings = buildIntelligenceFindings(lead.currentSiteUrl, lead.niche);
  await db
    .insert(leadIntelligence)
    .values({
      leadId,
      techStack: findings.techStack,
      sophisticationLevel: findings.sophisticationLevel,
      painPoints: findings.painPoints,
      likelyBudgetRange: findings.likelyBudgetRange,
      urgencyScore: findings.urgencyScore,
      objectionPredictions: findings.objectionPredictions,
      proposalScaffold: findings.proposalScaffold,
    })
    .onConflictDoUpdate({
      target: leadIntelligence.leadId,
      set: {
        techStack: findings.techStack,
        sophisticationLevel: findings.sophisticationLevel,
        painPoints: findings.painPoints,
        likelyBudgetRange: findings.likelyBudgetRange,
        urgencyScore: findings.urgencyScore,
        objectionPredictions: findings.objectionPredictions,
        proposalScaffold: findings.proposalScaffold,
        refreshedAt: new Date(),
      },
    });

  if (run) {
    await db
      .update(leadEnrichmentRuns)
      .set({ status: "succeeded", findings })
      .where(eq(leadEnrichmentRuns.id, run.id));
  }

  await db.insert(activities).values({
    leadId,
    type: "lead_intelligence_refreshed",
    data: findings,
  });

  return findings;
}

function buildIntelligenceFindings(url: string | null, niche: string | null) {
  const host = safeHost(url);
  const likelyWordPress = host.includes("wp") || host.includes("wordpress");
  const likelyWix = host.includes("wixsite");
  const techStack = {
    cms: likelyWordPress ? "wordpress" : likelyWix ? "wix" : "unknown",
    booking: "manual-review-required",
    analytics: "unknown",
    performancePosture: url ? "needs-lighthouse-confirmation" : "url-missing",
  };
  const painPoints = [
    "Mobile trial-class path needs inspection",
    "Schedule clarity and proof placement need review",
    niche ? `${niche} offer should be matched to student/parent intent` : "Niche-specific offer needs confirmation",
  ];
  return {
    techStack,
    sophisticationLevel: likelyWordPress || likelyWix ? "template-led" : "unknown",
    painPoints,
    likelyBudgetRange: url ? "$3k-$8k" : "unknown until site URL is provided",
    urgencyScore: url ? 62 : 35,
    objectionPredictions: ["Budget caution", "Concern about disrupting current class schedule", "Needs proof from similar academies"],
    proposalScaffold: {
      headline: "Trial-class conversion revamp",
      sections: ["Mobile path cleanup", "Live before/after proof", "Booking and follow-up automation"],
    },
  };
}

function safeHost(url: string | null): string {
  if (!url) return "";
  try {
    return new URL(url).host.toLowerCase();
  } catch {
    return url.toLowerCase();
  }
}
