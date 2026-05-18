import { desc, eq } from "drizzle-orm";
import { z } from "zod";

import {
  beltPromotionForScoreChange,
  explainIntentTimeline,
  recomputeScore,
  type ActivityLike,
} from "@cc/crm-core";
import { db, withRetry } from "@cc/db/client";
import {
  activities,
  intentTimelineExplanations,
  leadBeltPromotions,
  leads,
  type Lead,
} from "@cc/db/schema";

import { BUILT_IN_EMAIL_TEMPLATES } from "@/emails/templates";
import { publishCrmEvent } from "@/lib/crm/events";
import { rateLimitKey, verifyTurnstile } from "@/lib/crm/rate-limit";
import { sendLeadEmail, sendRawEmail } from "@/lib/crm/email";

export const leadCaptureSchema = z.object({
  email: z.string().email(),
  name: z.string().trim().min(1).max(120).optional(),
  phone: z.string().trim().max(40).optional(),
  academyName: z.string().trim().max(160).optional(),
  currentSiteUrl: z.string().url().optional(),
  niche: z
    .enum(["bjj", "mma", "muay_thai", "krav_maga", "karate", "taekwondo", "kickboxing", "mixed", "judo", "wrestling"])
    .optional(),
  monthlyRevenueRange: z.string().trim().max(80).optional(),
  message: z.string().trim().max(2000).optional(),
  source: z.string().trim().min(1).max(80),
  referrer: z.string().trim().max(500).optional(),
  utmSource: z.string().trim().max(120).optional(),
  utmMedium: z.string().trim().max(120).optional(),
  utmCampaign: z.string().trim().max(120).optional(),
  utmTerm: z.string().trim().max(120).optional(),
  utmContent: z.string().trim().max(120).optional(),
  country: z.string().trim().max(80).optional(),
  region: z.string().trim().max(80).optional(),
  city: z.string().trim().max(80).optional(),
  consentMarketing: z.coerce.boolean().default(false),
  turnstileToken: z.string().optional(),
  anonymousIntentScore: z.coerce.number().min(0).max(100).optional(),
});

export type LeadCaptureInput = z.infer<typeof leadCaptureSchema>;

export async function submitLead(input: LeadCaptureInput, meta: { ip?: string } = {}): Promise<Lead> {
  const parsed = leadCaptureSchema.parse(input);
  const rateKey = `lead:${meta.ip ?? parsed.email}`;
  if (!rateLimitKey(rateKey, 3, 60 * 60 * 1000)) {
    throw new Error("rate_limited");
  }
  const turnstileOk = await verifyTurnstile(parsed.turnstileToken, meta.ip);
  if (!turnstileOk) {
    throw new Error("turnstile_failed");
  }

  const ownerEmail = process.env.CRM_OWNER_EMAIL ?? "alkhdrmamwn45@gmail.com";
  const rows = await withRetry(() =>
    db
      .insert(leads)
      .values({
        email: parsed.email,
        ...(parsed.name ? { name: parsed.name } : {}),
        ...(parsed.phone ? { phone: parsed.phone } : {}),
        ...(parsed.academyName ? { academyName: parsed.academyName } : {}),
        ...(parsed.currentSiteUrl ? { currentSiteUrl: parsed.currentSiteUrl } : {}),
        ...(parsed.niche ? { niche: parsed.niche } : {}),
        ...(parsed.monthlyRevenueRange ? { monthlyRevenueRange: parsed.monthlyRevenueRange } : {}),
        ...(parsed.message ? { message: parsed.message } : {}),
        source: parsed.source,
        ...(parsed.referrer ? { referrer: parsed.referrer } : {}),
        ...(parsed.utmSource ? { utmSource: parsed.utmSource } : {}),
        ...(parsed.utmMedium ? { utmMedium: parsed.utmMedium } : {}),
        ...(parsed.utmCampaign ? { utmCampaign: parsed.utmCampaign } : {}),
        ...(parsed.utmTerm ? { utmTerm: parsed.utmTerm } : {}),
        ...(parsed.utmContent ? { utmContent: parsed.utmContent } : {}),
        ...(parsed.country ? { country: parsed.country } : {}),
        ...(parsed.region ? { region: parsed.region } : {}),
        ...(parsed.city ? { city: parsed.city } : {}),
        consentMarketing: parsed.consentMarketing,
        ownerEmail,
      })
      .returning(),
  );
  const lead = rows[0];
  if (!lead) throw new Error("lead_insert_failed");

  const score = await createActivityAndRecomputeScore({
    leadId: lead.id,
    type: "form_submit",
    data: {
      ...parsed,
      ...(parsed.anonymousIntentScore ? { anonymousIntentScore: parsed.anonymousIntentScore } : {}),
    },
  });

  const autoresponder = BUILT_IN_EMAIL_TEMPLATES.LeadAutoresponder({
    name: lead.name,
    email: lead.email,
  });
  await sendLeadEmail({
    leadId: lead.id,
    to: lead.email,
    subject: autoresponder.subject,
    html: autoresponder.html,
    text: autoresponder.text,
  });

  const internalAlert = BUILT_IN_EMAIL_TEMPLATES.HotLeadInternalAlert({
    name: lead.name,
    email: lead.email,
    score: score.score,
    reason: score.signals[0]?.event ?? "form submit",
  });
  await sendRawEmail({
    to: ownerEmail,
    subject: internalAlert.subject,
    html: internalAlert.html,
    text: internalAlert.text,
  });

  publishCrmEvent({ type: "lead.created", leadId: lead.id, score: score.score });
  return { ...lead, score: score.score };
}

export async function createActivityAndRecomputeScore(input: {
  leadId: string;
  dealId?: string;
  type: string;
  data?: unknown;
  actorEmail?: string;
}) {
  const leadRows = await db.select().from(leads).where(eq(leads.id, input.leadId)).limit(1);
  const lead = leadRows[0];
  if (!lead) throw new Error("lead_not_found");

  await db.insert(activities).values({
    leadId: input.leadId,
    ...(input.dealId ? { dealId: input.dealId } : {}),
    type: input.type as never,
    data: input.data,
    ...(input.actorEmail ? { actorEmail: input.actorEmail } : {}),
  });

  const rows = await db
    .select()
    .from(activities)
    .where(eq(activities.leadId, input.leadId))
    .orderBy(desc(activities.createdAt));

  const activityInput: ActivityLike[] = rows.map((activity) => ({
    id: activity.id,
    type: activity.type,
    data: activity.data,
    createdAt: activity.createdAt,
  }));
  const score = recomputeScore(activityInput);
  const promotion = beltPromotionForScoreChange(lead.score, score.score);
  const now = new Date();

  await db
    .update(leads)
    .set({ score: score.score, lastTouchedAt: now })
    .where(eq(leads.id, input.leadId));

  if (lead.score !== score.score) {
    await db.insert(activities).values({
      leadId: input.leadId,
      type: "score_recalculated",
      data: { scoreBefore: lead.score, scoreAfter: score.score, belt: score.belt },
    });
  }

  if (promotion) {
    await db.insert(leadBeltPromotions).values({
      leadId: input.leadId,
      fromBelt: promotion.fromBelt,
      toBelt: promotion.toBelt,
      reason: promotion.reason,
      scoreBefore: lead.score,
      scoreAfter: score.score,
    });
    await db.insert(activities).values({
      leadId: input.leadId,
      type: "lead_belt_promoted",
      data: promotion,
    });
  }

  const explanation = explainIntentTimeline(activityInput);
  await db.insert(intentTimelineExplanations).values({
    leadId: input.leadId,
    score: score.score,
    whyHot: explanation.reasons,
    topSignals: explanation.topSignals,
  });

  publishCrmEvent({ type: "lead.scored", leadId: input.leadId, score: score.score });
  return score;
}
