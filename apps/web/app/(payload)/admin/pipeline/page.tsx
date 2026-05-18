import { connection } from "next/server";

import { getPipelineBoard } from "@/lib/crm/admin-queries";

import { PipelineBoard } from "./pipeline-board";

export default async function PipelinePage() {
  await connection();
  const board = await getPipelineBoard();
  return (
    <main className="min-h-screen bg-bg p-6 text-fg">
      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Combat CRM Pipeline</h1>
          <p className="mt-1 text-sm text-muted">{board.pipeline?.name ?? "No active pipeline"}</p>
        </div>
      </div>
      <PipelineBoard board={board} />
    </main>
  );
}
