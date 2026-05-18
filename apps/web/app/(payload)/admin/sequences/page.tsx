import { redirect } from "next/navigation";
import { connection } from "next/server";

import { getFirstActiveSequence } from "@/lib/crm/admin-queries";

export default async function SequencesIndexPage() {
  await connection();
  const sequence = await getFirstActiveSequence();
  if (sequence) redirect(`/admin/sequences/${sequence.id}`);
  return (
    <main className="min-h-screen bg-bg p-6 text-fg">
      <h1 className="text-2xl font-semibold">Sequences</h1>
      <p className="mt-2 text-sm text-muted">Create a sequence in Payload first, then open it here to build the graph.</p>
    </main>
  );
}
