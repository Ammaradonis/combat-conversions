import { z } from "zod";

export const threadSummarySchema = z.object({
  tldr: z.string(),
  openQuestions: z.array(z.string()),
  commitments: z.array(
    z.object({
      who: z.enum(["us", "them"]),
      what: z.string(),
      due: z.string().optional(),
    }),
  ),
  sentiment: z.enum(["hot", "warm", "cooling", "cold"]),
  suggestedReply: z.string(),
});

export type ThreadSummary = z.infer<typeof threadSummarySchema>;

export type ThreadMessage = {
  direction: "inbound" | "outbound";
  fromAddress: string;
  toAddress: string;
  subject?: string | null;
  body: string;
  createdAt?: string | Date;
};

export async function summarizeThread(messages: ThreadMessage[]): Promise<ThreadSummary> {
  return summarizeThreadMessages(messages);
}

export function summarizeThreadMessages(messages: ThreadMessage[]): ThreadSummary {
  const transcript = messages
    .map((message) => `${message.direction === "inbound" ? "Them" : "Us"}: ${message.body}`)
    .join("\n");
  const inbound = messages.filter((message) => message.direction === "inbound");
  const latestInbound = inbound.at(-1);
  const openQuestions = extractQuestions(inbound.map((message) => message.body).join("\n"));
  const commitments = extractCommitments(messages);
  const sentiment = detectSentiment(transcript);
  const core = latestInbound?.body.split(/[.!?]/).find(Boolean)?.trim() ?? "The thread is active";

  return threadSummarySchema.parse({
    tldr: `${core}. ${messages.length} messages are in the thread, with sentiment currently ${sentiment}.`,
    openQuestions,
    commitments,
    sentiment,
    suggestedReply: buildSuggestedReply(openQuestions, commitments, sentiment),
  });
}

function extractQuestions(text: string): string[] {
  return text
    .split(/(?<=\?)/)
    .map((part) => part.trim())
    .filter((part) => part.endsWith("?"))
    .slice(0, 5);
}

function extractCommitments(messages: ThreadMessage[]): ThreadSummary["commitments"] {
  const commitments: ThreadSummary["commitments"] = [];
  for (const message of messages) {
    const lower = message.body.toLowerCase();
    if (!/\b(will|send|share|follow up|circle back)\b/.test(lower)) continue;
    commitments.push({
      who: message.direction === "outbound" ? "us" : "them",
      what: message.body.split(/[.!?]/).find((sentence) => /\b(will|send|share|follow up|circle back)\b/i.test(sentence))?.trim() ?? "Follow up",
      ...(lower.includes("tomorrow") ? { due: "tomorrow" } : {}),
    });
  }
  return commitments.slice(0, 6);
}

function detectSentiment(text: string): ThreadSummary["sentiment"] {
  const lower = text.toLowerCase();
  if (/\b(book|ready|proposal|call|excited|urgent)\b/.test(lower)) return "hot";
  if (/\b(interested|sounds good|send over|review)\b/.test(lower)) return "warm";
  if (/\b(later|busy|not now|next quarter)\b/.test(lower)) return "cooling";
  if (/\b(no thanks|stop|unsubscribe|too expensive)\b/.test(lower)) return "cold";
  return "warm";
}

function buildSuggestedReply(
  openQuestions: string[],
  commitments: ThreadSummary["commitments"],
  sentiment: ThreadSummary["sentiment"],
): string {
  const opener = sentiment === "hot" ? "This sounds like the right time to make the next step concrete." : "Thanks for the context.";
  const answer = openQuestions[0] ? `I'll answer this first: ${openQuestions[0]}` : "I can keep this focused on the highest-leverage issue.";
  const commitment = commitments.find((item) => item.who === "us");
  return `${opener} ${answer}${commitment ? ` I also have ${commitment.what.toLowerCase()} noted.` : ""}`;
}
