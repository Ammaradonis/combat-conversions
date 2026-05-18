import crypto from "node:crypto";

import { db } from "@cc/db/client";
import { activities, smsMessages, smsThreads } from "@cc/db/schema";

export type SendSmsInput = {
  leadId?: string;
  to: string;
  body: string;
};

export async function sendSms(input: SendSmsInput) {
  const url = process.env.SMS_BRIDGE_URL;
  const secret = process.env.SMS_BRIDGE_HMAC_SECRET;
  const providerMessageId = url && secret ? await sendViaBridge(url, secret, input) : `dev_sms_${Date.now()}`;

  if (input.leadId) {
    const threadRows = await db
      .insert(smsThreads)
      .values({ leadId: input.leadId, phone: input.to, lastMessageAt: new Date() })
      .returning();
    const thread = threadRows[0];
    if (thread) {
      await db.insert(smsMessages).values({
        threadId: thread.id,
        direction: "outbound",
        body: input.body,
        providerMessageId,
      });
      await db.insert(activities).values({
        leadId: input.leadId,
        type: "sms_sent",
        data: { to: input.to, providerMessageId },
      });
    }
  }

  return { providerMessageId };
}

async function sendViaBridge(url: string, secret: string, input: SendSmsInput): Promise<string> {
  const payload = JSON.stringify({ to: input.to, body: input.body });
  const signature = crypto.createHmac("sha256", secret).update(payload).digest("hex");
  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-combat-signature": signature,
    },
    body: payload,
  });
  if (!response.ok) throw new Error(`sms_bridge_failed:${response.status}`);
  const json = (await response.json()) as { id?: string };
  return json.id ?? `bridge_${Date.now()}`;
}
