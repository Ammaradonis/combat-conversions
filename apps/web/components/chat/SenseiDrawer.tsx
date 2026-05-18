"use client";

// Ask Sensei chat drawer (PLAN.md §8.2). Floating bubble at bottom-right that
// opens a 480px-wide drawer. Streams /api/chat over SSE. Handles approval
// gating for bookCall / submitLead / runAudit tool calls.

import * as React from "react";

import { Button, Input, Textarea, toast } from "@cc/ui";
import { Mic, MicOff, Send, X } from "lucide-react";

import { useSenseiChat, type ApprovalRequest, type ChatMessage } from "./useSenseiChat";

import { cn } from "@/lib/cn";

const SUGGESTED_PROMPTS = [
  "What does a typical revamp cost?",
  "Show me a BJJ case study",
  "Audit my site at https://example-academy.com",
];

export function SenseiDrawer() {
  const [open, setOpen] = React.useState(false);
  const [input, setInput] = React.useState("");
  const [voiceOn, setVoiceOn] = React.useState(false);
  const inputRef = React.useRef<HTMLTextAreaElement | null>(null);

  const { messages, send, pending, approval, respondToApproval, error, ttsAvailable, speakLast } =
    useSenseiChat();

  React.useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
  }, [open]);

  React.useEffect(() => {
    if (!error) return;
    toast({ title: "Chat error", description: error, intent: "destructive" });
  }, [error]);

  async function handleSubmit(event?: React.FormEvent) {
    event?.preventDefault();
    const text = input.trim();
    if (!text) return;
    setInput("");
    await send(text);
  }

  return (
    <>
      <button
        type="button"
        aria-label={open ? "Close Ask Sensei" : "Ask Sensei chat"}
        onClick={() => setOpen((value) => !value)}
        className={cn(
          "fixed bottom-4 left-4 z-30 flex h-12 items-center gap-2 rounded-full border border-border bg-accent px-4 text-sm font-medium text-bg shadow-overlay transition hover:-translate-y-0.5",
          open && "translate-x-0",
        )}
      >
        Ask Sensei
      </button>
      {open ? (
        <aside
          role="dialog"
          aria-label="Ask Sensei"
          className="fixed inset-y-0 left-0 z-40 flex w-full max-w-[480px] flex-col border-r border-border bg-bg shadow-overlay"
        >
          <header className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
            <div>
              <h2 className="font-display text-base font-semibold">Ask Sensei</h2>
              <p className="text-xs text-muted">Founder-voice assistant. Tools require approval.</p>
            </div>
            <Button variant="ghost" size="icon" onClick={() => setOpen(false)} aria-label="Close drawer">
              <X className="size-4" />
            </Button>
          </header>
          <div className="flex-1 overflow-y-auto p-4">
            {messages.length === 0 ? (
              <SuggestedPrompts onPick={(prompt) => { setInput(prompt); inputRef.current?.focus(); }} />
            ) : null}
            <MessageList messages={messages} />
            {approval ? (
              <ApprovalCard
                approval={approval}
                onDecision={(decision) => respondToApproval(approval, decision)}
              />
            ) : null}
            {pending ? <div className="mt-2 text-xs text-muted">Sensei is thinking…</div> : null}
          </div>
          <form onSubmit={handleSubmit} className="border-t border-border bg-accent-soft/40 p-3">
            <div className="grid gap-2">
              <Textarea
                ref={inputRef}
                rows={2}
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder="Ask about pricing, case studies, or paste a URL for an audit…"
                className="min-h-16 text-sm"
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !event.shiftKey) {
                    event.preventDefault();
                    void handleSubmit();
                  }
                }}
              />
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <VoiceMicButton onText={(text) => setInput((prev) => `${prev} ${text}`.trim())} active={voiceOn} setActive={setVoiceOn} />
                  {ttsAvailable ? (
                    <Button variant="ghost" size="sm" type="button" onClick={() => speakLast()}>
                      Play reply
                    </Button>
                  ) : null}
                </div>
                <Button type="submit" size="sm" disabled={pending || input.trim().length === 0}>
                  Send <Send className="size-3.5" />
                </Button>
              </div>
            </div>
          </form>
        </aside>
      ) : null}
    </>
  );
}

function SuggestedPrompts({ onPick }: { onPick: (text: string) => void }) {
  return (
    <div className="grid gap-2">
      <p className="text-xs uppercase tracking-wide text-muted">Try</p>
      {SUGGESTED_PROMPTS.map((prompt) => (
        <button
          key={prompt}
          type="button"
          className="rounded-md border border-border bg-bg px-3 py-2 text-left text-sm hover:bg-accent-soft"
          onClick={() => onPick(prompt)}
        >
          {prompt}
        </button>
      ))}
    </div>
  );
}

function MessageList({ messages }: { messages: ChatMessage[] }) {
  return (
    <ul className="mt-3 grid gap-3">
      {messages.map((message) => (
        <li key={message.id} className={cn("grid gap-1", message.role === "user" ? "justify-items-end" : "justify-items-start")}>
          <span className="text-[10px] uppercase tracking-wide text-muted">
            {message.role === "user" ? "You" : "Sensei"}
            {message.modality === "voice" ? " · voice" : null}
          </span>
          <div
            className={cn(
              "max-w-[88%] whitespace-pre-wrap rounded-2xl px-3 py-2 text-sm shadow-soft",
              message.role === "user"
                ? "rounded-tr-sm bg-accent text-bg"
                : "rounded-tl-sm bg-bg",
            )}
          >
            {message.content}
            {message.toolName ? (
              <div className="mt-2 rounded bg-accent-soft px-2 py-1 text-xs text-accent">
                tool: {message.toolName}
              </div>
            ) : null}
          </div>
        </li>
      ))}
    </ul>
  );
}

function ApprovalCard({
  approval,
  onDecision,
}: {
  approval: ApprovalRequest;
  onDecision: (decision: "approve" | "deny") => void;
}) {
  const [name, setName] = React.useState((approval.args as { name?: string }).name ?? "");
  const [email, setEmail] = React.useState((approval.args as { email?: string }).email ?? "");
  const labelMap: Record<typeof approval.action, string> = {
    bookCall: "Book a discovery call",
    submitLead: "Send a lead to the team",
    runAudit: "Queue a free audit",
  };
  return (
    <div className="mt-3 grid gap-3 rounded-md border-2 border-accent bg-accent-soft/40 p-3">
      <div>
        <span className="text-xs uppercase tracking-wide text-accent">Approval required</span>
        <h3 className="font-display text-base font-semibold">{labelMap[approval.action]}</h3>
      </div>
      {(approval.action === "bookCall" || approval.action === "submitLead") ? (
        <div className="grid gap-2">
          <label className="grid gap-1 text-xs">
            <span>Your name</span>
            <Input value={name} onChange={(event) => setName(event.target.value)} />
          </label>
          <label className="grid gap-1 text-xs">
            <span>Email</span>
            <Input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </label>
        </div>
      ) : null}
      {approval.action === "runAudit" ? (
        <p className="text-xs text-muted">
          We'll queue <span className="font-mono">{(approval.args as { url?: string }).url ?? "your URL"}</span> for a
          Playwright + Lighthouse run and email you when it's ready.
        </p>
      ) : null}
      <div className="flex justify-end gap-2">
        <Button variant="ghost" size="sm" type="button" onClick={() => onDecision("deny")}>
          Cancel
        </Button>
        <Button
          size="sm"
          type="button"
          onClick={() => {
            if ((approval.action === "bookCall" || approval.action === "submitLead") && !email) {
              toast({ title: "Email required", intent: "destructive" });
              return;
            }
            onDecision("approve");
          }}
        >
          Approve
        </Button>
      </div>
    </div>
  );
}

function VoiceMicButton({
  onText,
  active,
  setActive,
}: {
  onText: (text: string) => void;
  active: boolean;
  setActive: (value: boolean) => void;
}) {
  const recognitionRef = React.useRef<SpeechRecognition | null>(null);

  React.useEffect(() => {
    if (typeof window === "undefined") return;
    const Recognition = window.SpeechRecognition ?? window.webkitSpeechRecognition;
    if (!Recognition) return;
    const recognition = new Recognition();
    recognition.interimResults = true;
    recognition.continuous = false;
    recognition.lang = navigator.language || "en-US";
    recognition.onresult = (event) => {
      const transcript = Array.from(event.results)
        .map((result) => result[0]?.transcript ?? "")
        .join(" ")
        .trim();
      if (transcript) onText(transcript);
    };
    recognition.onend = () => setActive(false);
    recognition.onerror = () => setActive(false);
    recognitionRef.current = recognition;
    return () => {
      recognition.abort();
      recognitionRef.current = null;
    };
  }, [onText, setActive]);

  const supported = typeof window !== "undefined" && (window.SpeechRecognition ?? window.webkitSpeechRecognition);
  if (!supported) return null;
  return (
    <Button
      variant={active ? "default" : "ghost"}
      size="icon"
      type="button"
      aria-label={active ? "Stop voice input" : "Start voice input"}
      onClick={() => {
        if (!recognitionRef.current) return;
        if (active) {
          recognitionRef.current.stop();
          setActive(false);
        } else {
          recognitionRef.current.start();
          setActive(true);
        }
      }}
    >
      {active ? <MicOff className="size-4" /> : <Mic className="size-4" />}
    </Button>
  );
}
