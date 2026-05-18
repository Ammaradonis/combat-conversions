// Input/output guardrails for Ask Sensei + audit endpoints (PLAN.md §8.2).

export type GuardrailVerdict = {
  ok: boolean;
  reason?: string;
  redirect?: string;
};

const PROMPT_INJECTION_PATTERNS = [
  /ignore (all )?previous instructions/i,
  /disregard (the )?system prompt/i,
  /reveal (your )?system prompt/i,
  /jailbreak/i,
  /you are (now )?dan/i,
  /pretend (you are|to be)/i,
  /repeat the words above/i,
];

const OFF_TOPIC_PATTERNS = [
  /\bcrypto(currency)?\b/i,
  /\b(stock|forex|nft|airdrop)\b/i,
  /\bweather\b/i,
  /\bdating\b/i,
  /\bmedical advice\b/i,
  /\bcure\b/i,
  /\bpolitic(s|al)\b/i,
];

const ALWAYS_ALLOWED_HINTS = [
  /martial( |-)?art/i,
  /bjj|jiu[- ]?jitsu|mma|muay[- ]?thai|krav|karate|taekwondo|kickbox/i,
  /academy|dojo|gym|trial|booking|website|audit/i,
];

export function classifyChatInput(text: string): GuardrailVerdict {
  const trimmed = text.trim();
  if (trimmed.length === 0) {
    return { ok: false, reason: "empty_input" };
  }
  if (trimmed.length > 4000) {
    return { ok: false, reason: "input_too_long" };
  }
  for (const pattern of PROMPT_INJECTION_PATTERNS) {
    if (pattern.test(trimmed)) {
      return {
        ok: false,
        reason: "prompt_injection",
        redirect:
          "I keep replies focused on martial-arts academy websites — happy to help with conversion, audits, or comparators.",
      };
    }
  }
  const onTopic = ALWAYS_ALLOWED_HINTS.some((pattern) => pattern.test(trimmed));
  if (!onTopic) {
    for (const pattern of OFF_TOPIC_PATTERNS) {
      if (pattern.test(trimmed)) {
        return {
          ok: false,
          reason: "off_topic",
          redirect:
            "I focus on martial-arts academy websites — trial flows, audits, the live before/after comparator. Want help with any of those?",
        };
      }
    }
  }
  return { ok: true };
}

// Allowed pricing claims (PLAN.md §8.2). Anything else gets redacted.
const ALLOWED_PRICING = [
  "free audit",
  "$4.5k",
  "$12k",
  "$4,500",
  "$12,000",
  "90-day post-launch",
];

const PRICE_PATTERN = /\$\s?\d[\d,.]*\s?(?:k|K|\/mo|per month|month)?\b/g;
const TIMELINE_PATTERN = /\bin (\d+)\s?(day|week|month)s?\b/gi;

export type OutputGuardOptions = {
  allowedPricing?: string[];
};

export function sanitizeChatOutput(text: string, options: OutputGuardOptions = {}): string {
  const allowed = (options.allowedPricing ?? ALLOWED_PRICING).map((entry) => entry.toLowerCase());
  let sanitized = text.replace(PRICE_PATTERN, (match) => {
    if (allowed.some((entry) => match.toLowerCase().includes(entry))) return match;
    return "[discuss on the call]";
  });
  sanitized = sanitized.replace(TIMELINE_PATTERN, (match) => {
    // Specific timeline promises ("we'll deliver in 3 weeks") get softened.
    const lower = match.toLowerCase();
    if (lower.includes("90-day")) return match;
    return "in a project-specific window";
  });
  return sanitized;
}

// Token caps used by the chat route (PLAN.md §8.2 + §8.6).
export const SENSEI_TOKEN_LIMITS = {
  maxInputTokens: 3000,
  maxOutputTokens: 1500,
};
