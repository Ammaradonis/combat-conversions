type CrmEvent =
  | { type: "lead.created"; leadId: string; score: number }
  | { type: "lead.scored"; leadId: string; score: number }
  | { type: "deal.moved"; dealId: string; stageId: string };

type Listener = (event: CrmEvent) => void;

const listeners = new Set<Listener>();

export function publishCrmEvent(event: CrmEvent) {
  for (const listener of listeners) {
    listener(event);
  }
}

export function subscribeCrmEvents(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
