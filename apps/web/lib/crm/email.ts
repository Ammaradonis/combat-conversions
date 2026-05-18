import { and, desc, eq } from "drizzle-orm";

import { db } from "@cc/db/client";
import { activities, emailMessages, emailTemplates, emailThreads, leads } from "@cc/db/schema";

export type EmailSendResult = {
  provider: "resend" | "dev";
  id: string;
};

export type SendRawEmailInput = {
  to: string;
  subject: string;
  html: string;
  text: string;
  from?: string;
};

export type SendLeadEmailInput = SendRawEmailInput & {
  leadId: string;
  threadId?: string;
};

const defaultFrom = process.env.RESEND_FROM_EMAIL ?? "Combat Conversions <hello@combatconversions.online>";

export async function sendRawEmail(input: SendRawEmailInput): Promise<EmailSendResult> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return { provider: "dev", id: `dev_${Date.now()}` };
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: input.from ?? defaultFrom,
      to: input.to,
      subject: input.subject,
      html: input.html,
      text: input.text,
    }),
  });

  if (!response.ok) {
    throw new Error(`resend_send_failed:${response.status}`);
  }
  const payload = (await response.json()) as { id?: string };
  return { provider: "resend", id: payload.id ?? `resend_${Date.now()}` };
}

export async function sendLeadEmail(input: SendLeadEmailInput): Promise<EmailSendResult & { messageId: number; threadId: string }> {
  const leadRows = await db.select().from(leads).where(eq(leads.id, input.leadId)).limit(1);
  const lead = leadRows[0];
  if (!lead) throw new Error("lead_not_found");

  const threadId = input.threadId ?? (await ensureEmailThread(input.leadId, input.subject));
  const trackedHtml = withTracking(input.html, input.leadId);
  const result = await sendRawEmail({ ...input, html: trackedHtml });

  const messageRows = await db
    .insert(emailMessages)
    .values({
      threadId,
      direction: "outbound",
      fromAddress: input.from ?? defaultFrom,
      toAddress: input.to,
      subject: input.subject,
      body: input.text,
      bodyHtml: trackedHtml,
      messageId: result.id,
    })
    .returning();
  const message = messageRows[0];
  if (!message) throw new Error("email_message_insert_failed");

  await db.update(emailThreads).set({ lastMessageAt: new Date() }).where(eq(emailThreads.id, threadId));
  await db.insert(activities).values({
    leadId: input.leadId,
    type: "email_sent",
    data: { subject: input.subject, messageId: message.id, providerMessageId: result.id },
  });

  return { ...result, messageId: message.id, threadId };
}

export async function renderStoredTemplate(slug: string, variables: Record<string, unknown>) {
  const rows = await db
    .select()
    .from(emailTemplates)
    .where(and(eq(emailTemplates.slug, slug), eq(emailTemplates.isActive, true)))
    .limit(1);
  const template = rows[0];
  if (!template) throw new Error("template_not_found");
  return {
    subject: interpolate(template.subject, variables),
    html: interpolate(template.bodyHtml, variables),
    text: interpolate(template.bodyText, variables),
  };
}

export async function recordEmailOpen(messageId: number) {
  const rows = await db
    .update(emailMessages)
    .set({ openedAt: new Date() })
    .where(eq(emailMessages.id, messageId))
    .returning();
  const message = rows[0];
  if (!message) return;
  const threadRows = await db.select().from(emailThreads).where(eq(emailThreads.id, message.threadId)).limit(1);
  const thread = threadRows[0];
  if (!thread) return;
  await db.insert(activities).values({
    leadId: thread.leadId,
    type: "email_opened",
    data: { messageId },
  });
}

export async function recordEmailClick(messageId: number, url: string) {
  const rows = await db
    .update(emailMessages)
    .set({ clickedAt: new Date() })
    .where(eq(emailMessages.id, messageId))
    .returning();
  const message = rows[0];
  if (!message) return;
  const threadRows = await db.select().from(emailThreads).where(eq(emailThreads.id, message.threadId)).limit(1);
  const thread = threadRows[0];
  if (!thread) return;
  await db.insert(activities).values({
    leadId: thread.leadId,
    type: "email_clicked",
    data: { messageId, url },
  });
}

export async function attachInboundEmail(input: {
  fromAddress: string;
  toAddress: string;
  subject: string;
  body: string;
  bodyHtml?: string;
  messageId?: string;
  inReplyTo?: string;
}) {
  const leadRows = await db
    .select()
    .from(leads)
    .where(eq(leads.email, input.fromAddress))
    .orderBy(desc(leads.createdAt))
    .limit(1);
  const lead = leadRows[0];
  if (!lead) throw new Error("lead_not_found");

  const threadId = await findThreadForReply(lead.id, input.inReplyTo, input.subject);
  const messageRows = await db
    .insert(emailMessages)
    .values({
      threadId,
      direction: "inbound",
      fromAddress: input.fromAddress,
      toAddress: input.toAddress,
      subject: input.subject,
      body: input.body,
      ...(input.bodyHtml ? { bodyHtml: input.bodyHtml } : {}),
      ...(input.messageId ? { messageId: input.messageId } : {}),
      ...(input.inReplyTo ? { inReplyTo: input.inReplyTo } : {}),
    })
    .returning();
  await db.update(emailThreads).set({ lastMessageAt: new Date() }).where(eq(emailThreads.id, threadId));
  await db.insert(activities).values({
    leadId: lead.id,
    type: "email_replied",
    data: { subject: input.subject, messageId: messageRows[0]?.id },
  });
  return { leadId: lead.id, threadId };
}

async function ensureEmailThread(leadId: string, subject: string): Promise<string> {
  const rows = await db
    .insert(emailThreads)
    .values({ leadId, subject, lastMessageAt: new Date() })
    .returning();
  const thread = rows[0];
  if (!thread) throw new Error("email_thread_insert_failed");
  return thread.id;
}

async function findThreadForReply(leadId: string, inReplyTo: string | undefined, subject: string): Promise<string> {
  if (inReplyTo) {
    const messages = await db
      .select()
      .from(emailMessages)
      .where(eq(emailMessages.messageId, inReplyTo))
      .limit(1);
    const message = messages[0];
    if (message) return message.threadId;
  }

  const normalized = subject.replace(/^re:\s*/i, "");
  const threads = await db
    .select()
    .from(emailThreads)
    .where(and(eq(emailThreads.leadId, leadId), eq(emailThreads.subject, normalized)))
    .limit(1);
  return threads[0]?.id ?? ensureEmailThread(leadId, normalized);
}

function withTracking(html: string, leadId: string): string {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const rewritten = html.replace(/href="([^"]+)"/g, (_match, url: string) => {
    if (url.startsWith("mailto:") || url.startsWith("#")) return `href="${url}"`;
    return `href="${base}/api/email/track-click?lead=${encodeURIComponent(leadId)}&url=${encodeURIComponent(url)}"`;
  });
  return `${rewritten}<img src="${base}/api/email/track-open?lead=${encodeURIComponent(leadId)}" width="1" height="1" alt="" style="display:none" />`;
}

function interpolate(template: string, variables: Record<string, unknown>): string {
  return template.replace(/\{\{\s*([a-zA-Z0-9_.-]+)\s*\}\}/g, (_match, key: string) => {
    const value = variables[key];
    return value === undefined || value === null ? "" : String(value);
  });
}
