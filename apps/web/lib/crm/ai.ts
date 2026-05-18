import { asc, desc, eq } from "drizzle-orm";

import { suggestNextActionFromSnapshot } from "@cc/ai/next-best-action";
import { summarizeThreadMessages } from "@cc/ai/thread-summary";
import { db, dbReplica } from "@cc/db/client";
import { activities, emailMessages, emailThreads, leads, smsMessages, smsThreads } from "@cc/db/schema";

import type { LeadSnapshot } from "@cc/ai/next-best-action";
import type { ThreadMessage } from "@cc/ai/thread-summary";

export async function suggestNextActionForLead(leadId: string) {
  const snapshot = await loadLeadSnapshot(leadId);
  if (!snapshot) throw new Error("lead_not_found");
  return suggestNextActionFromSnapshot(snapshot);
}

export async function summarizeEmailThread(threadId: string) {
  const rows = await dbReplica
    .select()
    .from(emailMessages)
    .where(eq(emailMessages.threadId, threadId))
    .orderBy(asc(emailMessages.createdAt));
  const messages: ThreadMessage[] = rows.map((message) => ({
    direction: message.direction,
    fromAddress: message.fromAddress,
    toAddress: message.toAddress,
    subject: message.subject,
    body: message.body,
    createdAt: message.createdAt,
  }));
  const summary = summarizeThreadMessages(messages);
  await db.update(emailThreads).set({ aiSummary: summary }).where(eq(emailThreads.id, threadId));
  return summary;
}

async function loadLeadSnapshot(leadId: string): Promise<LeadSnapshot | null> {
  const leadRows = await dbReplica.select().from(leads).where(eq(leads.id, leadId)).limit(1);
  const lead = leadRows[0];
  if (!lead) return null;

  const activityRows = await dbReplica
    .select()
    .from(activities)
    .where(eq(activities.leadId, leadId))
    .orderBy(desc(activities.createdAt))
    .limit(100);

  const threadRows = await dbReplica
    .select()
    .from(emailThreads)
    .where(eq(emailThreads.leadId, leadId))
    .orderBy(desc(emailThreads.lastMessageAt))
    .limit(3);
  const emailRows = threadRows.length
    ? (
        await Promise.all(
          threadRows.map((thread) =>
            dbReplica
              .select()
              .from(emailMessages)
              .where(eq(emailMessages.threadId, thread.id))
              .orderBy(desc(emailMessages.createdAt))
              .limit(5),
          ),
        )
      ).flat()
    : [];

  const smsThreadRows = await dbReplica
    .select()
    .from(smsThreads)
    .where(eq(smsThreads.leadId, leadId))
    .orderBy(desc(smsThreads.lastMessageAt))
    .limit(2);
  const smsRows = smsThreadRows.length
    ? (
        await Promise.all(
          smsThreadRows.map((thread) =>
            dbReplica
              .select()
              .from(smsMessages)
              .where(eq(smsMessages.threadId, thread.id))
              .orderBy(desc(smsMessages.createdAt))
              .limit(3),
          ),
        )
      ).flat()
    : [];

  return {
    lead: {
      id: lead.id,
      email: lead.email,
      name: lead.name,
      score: lead.score,
      status: lead.status,
      currentSiteUrl: lead.currentSiteUrl,
      niche: lead.niche,
    },
    activities: activityRows.map((activity) => ({
      id: activity.id,
      type: activity.type,
      data: activity.data,
      createdAt: activity.createdAt,
    })),
    emails: emailRows.map((message) => ({
      direction: message.direction,
      subject: message.subject,
      body: message.body,
      createdAt: message.createdAt,
    })),
    sms: smsRows.map((message) => ({
      direction: message.direction,
      body: message.body,
      createdAt: message.createdAt,
    })),
  };
}
