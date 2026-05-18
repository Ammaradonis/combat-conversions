// Server-side helpers shared by /api/chat and /api/chat/speak. Keeps the route
// thin and gives unit tests a seam for stubbing the model.

import { classifyChatInput, sanitizeChatOutput, SENSEI_TOKEN_LIMITS } from "@cc/ai/guardrails";

import { DEMO_PROJECTS, getDemoProjectBySlug } from "@/lib/content/demo-projects";
import { JOURNAL_POSTS } from "@/lib/content/journal";
import { NICHES } from "@/lib/content/niches";
import { logger } from "@/lib/logger";

export type SenseiMessage = {
  role: "system" | "user" | "assistant" | "tool";
  content: string;
  toolName?: string;
  toolCallId?: string;
};

export type SenseiToolName =
  | "searchProjects"
  | "getCaseStudy"
  | "bookCall"
  | "submitLead"
  | "runAudit";

export type SenseiToolCall =
  | { name: "searchProjects"; args: { query: string } }
  | { name: "getCaseStudy"; args: { slug: string } }
  | { name: "bookCall"; args: { name?: string; email: string; slot?: string } }
  | { name: "submitLead"; args: { name?: string; email: string; niche?: string; message?: string } }
  | { name: "runAudit"; args: { url: string } };

export type SenseiTurn = {
  reply: string;
  toolCalls: SenseiToolCall[];
  refused: boolean;
  refusalReason?: string;
  language: "en" | "es" | "pt";
};

const APPROVAL_REQUIRED: Record<SenseiToolName, boolean> = {
  searchProjects: false,
  getCaseStudy: false,
  bookCall: true,
  submitLead: true,
  runAudit: true,
};

export function toolRequiresApproval(name: SenseiToolName): boolean {
  return APPROVAL_REQUIRED[name];
}

export function detectLanguage(text: string): "en" | "es" | "pt" {
  const lower = text.toLowerCase();
  // Quick heuristic — fine for first-turn detection; the AI SDK refines later.
  if (/\b(hola|gracias|por favor|cómo|qué|dónde|cuándo)\b/.test(lower)) return "es";
  if (/\b(olá|obrigad[ao]|por favor|você|como|quanto)\b/.test(lower)) return "pt";
  return "en";
}

// Deterministic offline implementation used when ANTHROPIC_API_KEY is missing
// or when running under CHAOS / test. Always returns a sensible answer +
// emits the same tool-call shape the streaming route uses, so the UI surface
// looks identical in local dev as it does in prod.
export function senseiOfflineTurn(messages: SenseiMessage[]): SenseiTurn {
  const last = messages.findLast((message) => message.role === "user");
  const text = last?.content ?? "";
  const verdict = classifyChatInput(text);
  if (!verdict.ok) {
    const refusal: SenseiTurn = {
      reply: verdict.redirect ?? "I keep this focused on martial-arts academy websites — what's the goal for your site?",
      toolCalls: [],
      refused: true,
      language: detectLanguage(text),
    };
    if (verdict.reason) refusal.refusalReason = verdict.reason;
    return refusal;
  }
  const language = detectLanguage(text);

  if (/audit/i.test(text) && /\bhttps?:\/\//.test(text)) {
    const url = text.match(/\bhttps?:\/\/\S+/)?.[0] ?? "";
    return {
      reply: localiseReply(
        language,
        `Running an audit on ${url}. It returns within 48 hours with a Dojo Pulse score and a top-5 fix list. I'll need approval below before I queue it.`,
      ),
      toolCalls: [{ name: "runAudit", args: { url } }],
      refused: false,
      language,
    };
  }

  if (/book|schedule|call|discovery/i.test(text)) {
    return {
      reply: localiseReply(
        language,
        "Happy to book a discovery call — 30 minutes, free. Approve the request below and I'll lock in the next available slot.",
      ),
      toolCalls: [{ name: "bookCall", args: { email: "prospect@example.com" } }],
      refused: false,
      language,
    };
  }

  if (/show|see|case study|portfolio|similar/i.test(text)) {
    return {
      reply: localiseReply(
        language,
        searchProjectsSummary(text),
      ),
      toolCalls: [{ name: "searchProjects", args: { query: text } }],
      refused: false,
      language,
    };
  }

  const projects = DEMO_PROJECTS.slice(0, 2)
    .map((project) => `${project.clientName} — ${project.conversionLift}`)
    .join("; ");
  return {
    reply: localiseReply(
      language,
      sanitizeChatOutput(
        `Recent live before/after rebuilds: ${projects}. Ask for any niche by name and I'll surface the exact case study.`,
      ),
    ),
    toolCalls: [],
    refused: false,
    language,
  };
}

function searchProjectsSummary(query: string): string {
  const lower = query.toLowerCase();
  const niche = NICHES.find((entry) =>
    [entry.slug, entry.shortLabel.toLowerCase(), entry.payloadKey].some((token) => lower.includes(token)),
  );
  const pool = niche
    ? DEMO_PROJECTS.filter((project) => project.nichePayloadKey === niche.payloadKey)
    : DEMO_PROJECTS;
  if (pool.length === 0) {
    return "I do not have a case study in the portfolio that matches yet — I can still queue an audit on your URL.";
  }
  const top = pool.slice(0, 3)
    .map((project) => `${project.clientName} (${project.clientLocation}) — ${project.conversionLift}`)
    .join("; ");
  return `Closest matches: ${top}. Want the live comparator for any of them?`;
}

function localiseReply(language: "en" | "es" | "pt", english: string): string {
  if (language === "en") return english;
  if (language === "es") {
    return english
      .replace(/Happy to book a discovery call/, "Listo para reservar una llamada de descubrimiento")
      .replace(/Approve the request below/, "Aprueba la solicitud abajo")
      .replace(/Running an audit on/, "Ejecutando una auditoría en")
      .replace(/returns within 48 hours/, "se devuelve en 48 horas")
      .replace(/Want the live comparator for any of them\?/, "¿Quieres el comparador en vivo de alguno?")
      .replace(/Recent live before\/after rebuilds:/, "Reconstrucciones recientes en vivo:");
  }
  return english
    .replace(/Happy to book a discovery call/, "Posso agendar uma chamada de descoberta")
    .replace(/Approve the request below/, "Aprove o pedido abaixo")
    .replace(/Running an audit on/, "Executando uma auditoria em")
    .replace(/returns within 48 hours/, "retorna em 48 horas")
    .replace(/Want the live comparator for any of them\?/, "Quer o comparador ao vivo de algum?")
    .replace(/Recent live before\/after rebuilds:/, "Recentes reconstruções ao vivo:");
}

export function executeChatTool(call: SenseiToolCall): unknown {
  switch (call.name) {
    case "searchProjects":
      return DEMO_PROJECTS.filter((project) =>
        [project.clientName, project.tagline, project.niche]
          .join(" ")
          .toLowerCase()
          .includes(call.args.query.toLowerCase()),
      )
        .slice(0, 3)
        .map((project) => ({
          slug: project.slug,
          clientName: project.clientName,
          niche: project.niche,
          conversionLift: project.conversionLift,
        }));
    case "getCaseStudy": {
      const project = getDemoProjectBySlug(call.args.slug);
      if (!project) return { error: "not_found" };
      return {
        slug: project.slug,
        clientName: project.clientName,
        niche: project.niche,
        location: project.clientLocation,
        metricsAfter: project.metricsAfter,
        conversionLift: project.conversionLift,
        testimonial: project.testimonial,
      };
    }
    case "bookCall":
    case "submitLead":
    case "runAudit":
      // These are approval-gated; the route returns the approval envelope and
      // only fires the real side-effect when the client posts back the approval.
      return { needsApproval: true, action: call.name, args: call.args };
    default:
      return { error: "unknown_tool" };
  }
}

export const SENSEI_LIMITS = SENSEI_TOKEN_LIMITS;

export function buildSystemPromptHeader(): string {
  return `You are Sensei, the Combat Conversions chatbot.
Tools available: ${(["searchProjects", "getCaseStudy", "bookCall", "submitLead", "runAudit"] as SenseiToolName[]).join(", ")}.
bookCall, submitLead, and runAudit require user approval before execution.
Token budgets: ${SENSEI_LIMITS.maxInputTokens} in / ${SENSEI_LIMITS.maxOutputTokens} out per turn.`;
}

export type SenseiToolEvent = { type: "tool"; toolCall: SenseiToolCall; result: unknown };
export type SenseiTextEvent = { type: "text"; delta: string };
export type SenseiDoneEvent = { type: "done"; refused: boolean; language: "en" | "es" | "pt" };
export type SenseiEvent = SenseiTextEvent | SenseiToolEvent | SenseiDoneEvent;

// Encode a SenseiEvent as a single SSE line. The chat route uses this so the
// client can render token-by-token without depending on the AI SDK shape.
export function encodeEvent(event: SenseiEvent): string {
  return `data: ${JSON.stringify(event)}\n\n`;
}

export function streamTurn(messages: SenseiMessage[]): ReadableStream<Uint8Array> {
  const turn = senseiOfflineTurn(messages);
  logger.info("[sensei] offline turn", {
    refused: turn.refused,
    refusalReason: turn.refusalReason,
    toolCount: turn.toolCalls.length,
    language: turn.language,
  });
  const encoder = new TextEncoder();
  return new ReadableStream({
    async start(controller) {
      // Stream the reply in 24-char chunks to approximate token streaming.
      const reply = sanitizeChatOutput(turn.reply);
      for (let i = 0; i < reply.length; i += 24) {
        controller.enqueue(encoder.encode(encodeEvent({ type: "text", delta: reply.slice(i, i + 24) })));
        await new Promise((resolve) => setTimeout(resolve, 12));
      }
      for (const call of turn.toolCalls) {
        controller.enqueue(
          encoder.encode(encodeEvent({ type: "tool", toolCall: call, result: executeChatTool(call) })),
        );
      }
      controller.enqueue(
        encoder.encode(encodeEvent({ type: "done", refused: turn.refused, language: turn.language })),
      );
      controller.close();
    },
  });
}
