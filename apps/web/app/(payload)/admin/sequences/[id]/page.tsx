import { notFound } from "next/navigation";
import { connection } from "next/server";

import { getSequenceAdmin } from "@/lib/crm/admin-queries";

import { SequenceBuilder } from "./sequence-builder";

export default async function SequencePage({ params }: { params: Promise<{ id: string }> }) {
  await connection();
  const { id } = await params;
  const data = await getSequenceAdmin(id);
  if (!data) notFound();
  return (
    <main className="min-h-screen bg-bg p-6 text-fg">
      <div className="mb-6">
        <p className="text-sm text-muted">Visual email-sequence builder</p>
        <h1 className="text-2xl font-semibold">{data.sequence.name}</h1>
      </div>
      <SequenceBuilder sequenceId={id} initialGraph={data.graph} />
    </main>
  );
}
