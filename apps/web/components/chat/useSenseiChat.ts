"use client";

import * as React from "react";

export type ChatRole = "user" | "assistant" | "tool";
export type ChatMessage = {
  id: string;
  role: ChatRole;
  content: string;
  toolName?: string;
  modality?: "text" | "voice";
  createdAt: string;
};

export type ApprovalAction = "bookCall" | "submitLead" | "runAudit";
export type ApprovalRequest = {
  id: string;
  action: ApprovalAction;
  args: Record<string, unknown>;
};

const CONVERSATION_COOKIE = "cc_chat_session";

function readConversationId(): string {
  if (typeof window === "undefined") return "ssr-placeholder";
  const stored = window.localStorage.getItem(CONVERSATION_COOKIE);
  if (stored) return stored;
  const next = crypto.randomUUID();
  window.localStorage.setItem(CONVERSATION_COOKIE, next);
  return next;
}

export function useSenseiChat() {
  const conversationIdRef = React.useRef<string>("");
  const [messages, setMessages] = React.useState<ChatMessage[]>([]);
  const [pending, setPending] = React.useState(false);
  const [approval, setApproval] = React.useState<ApprovalRequest | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [ttsAvailable] = React.useState(true);

  React.useEffect(() => {
    if (conversationIdRef.current) return;
    conversationIdRef.current = readConversationId();
    void fetch(`/api/chat/history?conversationId=${conversationIdRef.current}`)
      .then((response) => (response.ok ? response.json() : null))
      .then((payload) => {
        if (payload?.messages) setMessages(payload.messages as ChatMessage[]);
      })
      .catch(() => {
        // history is best-effort; ignore failures
      });
  }, []);

  const send = React.useCallback(async (text: string) => {
    if (!text.trim()) return;
    setError(null);
    setPending(true);
    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content: text,
      createdAt: new Date().toISOString(),
    };
    const assistantMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: "assistant",
      content: "",
      createdAt: new Date().toISOString(),
    };
    setMessages((current) => [...current, userMessage, assistantMessage]);
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          conversationId: conversationIdRef.current,
          messages: [...messages, userMessage].map(({ role, content }) => ({ role, content })),
        }),
      });
      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as { error?: string } | null;
        throw new Error(payload?.error ?? `chat_failed_${response.status}`);
      }
      const reader = response.body?.getReader();
      if (!reader) throw new Error("no_stream");
      const decoder = new TextDecoder();
      let buffer = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n\n");
        buffer = lines.pop() ?? "";
        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          const payload = line.slice(6);
          try {
            const event = JSON.parse(payload) as
              | { type: "text"; delta: string }
              | { type: "tool"; toolCall: { name: ApprovalAction | string; args: Record<string, unknown> }; result: { needsApproval?: boolean } }
              | { type: "done"; refused: boolean; language: string };
            if (event.type === "text") {
              setMessages((current) =>
                current.map((message) =>
                  message.id === assistantMessage.id
                    ? { ...message, content: `${message.content}${event.delta}` }
                    : message,
                ),
              );
            } else if (event.type === "tool") {
              const isApprovalTool = ["bookCall", "submitLead", "runAudit"].includes(event.toolCall.name);
              if (isApprovalTool && event.result?.needsApproval) {
                setApproval({
                  id: crypto.randomUUID(),
                  action: event.toolCall.name as ApprovalAction,
                  args: event.toolCall.args,
                });
              } else {
                setMessages((current) => [
                  ...current,
                  {
                    id: crypto.randomUUID(),
                    role: "tool",
                    content: JSON.stringify(event.result),
                    toolName: event.toolCall.name,
                    createdAt: new Date().toISOString(),
                  },
                ]);
              }
            } else if (event.type === "done") {
              // no-op; the assistant message is fully populated
            }
          } catch {
            // ignore malformed SSE lines
          }
        }
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "chat_failed");
    } finally {
      setPending(false);
    }
  }, [messages]);

  const respondToApproval = React.useCallback(
    async (request: ApprovalRequest, decision: "approve" | "deny") => {
      setApproval(null);
      if (decision === "deny") {
        setMessages((current) => [
          ...current,
          {
            id: crypto.randomUUID(),
            role: "tool",
            content: `Approval denied for ${request.action}.`,
            toolName: request.action,
            createdAt: new Date().toISOString(),
          },
        ]);
        return;
      }
      try {
        const response = await fetch("/api/chat/approve", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            conversationId: conversationIdRef.current,
            action: request.action,
            args: request.args,
          }),
        });
        const payload = (await response.json()) as { ok: boolean; receipt?: unknown; error?: string };
        if (!response.ok || !payload.ok) {
          throw new Error(payload.error ?? "approval_failed");
        }
        setMessages((current) => [
          ...current,
          {
            id: crypto.randomUUID(),
            role: "tool",
            content: `Approved · ${request.action} executed. Receipt: ${JSON.stringify(payload.receipt)}`,
            toolName: request.action,
            createdAt: new Date().toISOString(),
          },
        ]);
      } catch (caught) {
        setError(caught instanceof Error ? caught.message : "approval_failed");
      }
    },
    [],
  );

  const speakLast = React.useCallback(async () => {
    const lastAssistant = [...messages].reverse().find((message) => message.role === "assistant" && message.content);
    if (!lastAssistant) return;
    try {
      const response = await fetch("/api/chat/speak", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ text: lastAssistant.content }),
      });
      if (!response.ok) throw new Error(`speak_failed_${response.status}`);
      const blob = await response.blob();
      const audio = new Audio(URL.createObjectURL(blob));
      void audio.play();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "speak_failed");
    }
  }, [messages]);

  return { messages, send, pending, approval, respondToApproval, error, ttsAvailable, speakLast };
}
