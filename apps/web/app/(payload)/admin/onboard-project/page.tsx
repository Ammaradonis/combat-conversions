import { connection } from "next/server";

import { OnboardProjectForm } from "./onboard-project-form";

export default async function OnboardProjectPage() {
  await connection();

  return (
    <main className="bg-bg text-fg min-h-screen p-6">
      <div className="mb-6 max-w-4xl">
        <p className="text-accent text-sm font-medium">Snapshot operations</p>
        <h1 className="mt-2 text-2xl font-semibold">Onboard project snapshots</h1>
        <p className="text-muted mt-2 max-w-2xl text-sm leading-6">
          Create the old/new static snapshot pair, write the bridge and headers, seed the
          Payload-ready metadata, and run the demo-readiness checks from one place.
        </p>
      </div>
      <OnboardProjectForm />
    </main>
  );
}
