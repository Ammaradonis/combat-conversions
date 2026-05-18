import { notFound } from "next/navigation";
import { connection } from "next/server";

import { ActivityIcon, LeadScoreMeter } from "@cc/ui";

import { suggestNextActionForLead } from "@/lib/crm/ai";
import { getLeadDetail } from "@/lib/crm/admin-queries";

import { EmailComposer } from "./email-composer";
import { NextActionPanel } from "./next-action-panel";
import { ThreadSummaryButton } from "./thread-summary-button";

export default async function LeadDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await connection();
  const { id } = await params;
  const detail = await getLeadDetail(id);
  if (!detail) notFound();
  const suggestion = await suggestNextActionForLead(id);

  return (
    <main className="min-h-screen bg-bg p-6 text-fg">
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <section className="grid gap-4">
          <div className="rounded-md border border-border bg-bg p-5 shadow-soft">
            <p className="text-sm text-muted">{detail.lead.academyName ?? "Academy lead"}</p>
            <h1 className="mt-1 text-2xl font-semibold">{detail.lead.name ?? detail.lead.email}</h1>
            <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-muted">Email</dt>
                <dd>{detail.lead.email}</dd>
              </div>
              <div>
                <dt className="text-muted">Phone</dt>
                <dd>{detail.lead.phone ?? "Not provided"}</dd>
              </div>
              <div>
                <dt className="text-muted">Current site</dt>
                <dd>{detail.lead.currentSiteUrl ?? "Not provided"}</dd>
              </div>
              <div>
                <dt className="text-muted">Status</dt>
                <dd>{detail.lead.status}</dd>
              </div>
            </dl>
          </div>

          <NextActionPanel leadId={id} initialSuggestion={suggestion} />

          <section className="rounded-md border border-border bg-bg p-5 shadow-soft">
            <h2 className="text-lg font-semibold">Activity timeline</h2>
            <ol className="mt-4 grid gap-3">
              {detail.activities.map((activity) => (
                <li key={activity.id} className="flex gap-3 rounded-md border border-border p-3">
                  <span className="mt-1">
                    <ActivityIcon type={activity.type} />
                  </span>
                  <div>
                    <p className="text-sm font-medium">{activity.type.replaceAll("_", " ")}</p>
                    <p className="text-xs text-muted">{activity.createdAt.toISOString()}</p>
                    {activity.data ? (
                      <pre className="mt-2 max-h-28 overflow-auto rounded-md bg-accent-soft p-2 text-xs text-muted">
                        {JSON.stringify(activity.data, null, 2)}
                      </pre>
                    ) : null}
                  </div>
                </li>
              ))}
            </ol>
          </section>
        </section>

        <aside className="grid content-start gap-4">
          <LeadScoreMeter score={detail.lead.score} belt={detail.belt} />
          <EmailComposer
            leadId={detail.lead.id}
            to={detail.lead.email}
            templates={detail.emailTemplates.map((template) => ({ slug: template.slug, name: template.name }))}
          />
          <section className="rounded-md border border-border bg-bg p-4 shadow-soft">
            <h2 className="text-base font-semibold">Lead intelligence</h2>
            {detail.intelligence ? (
              <pre className="mt-3 max-h-72 overflow-auto rounded-md bg-accent-soft p-3 text-xs text-muted">
                {JSON.stringify(detail.intelligence, null, 2)}
              </pre>
            ) : (
              <p className="mt-2 text-sm text-muted">No intelligence run yet.</p>
            )}
          </section>
          <section className="rounded-md border border-border bg-bg p-4 shadow-soft">
            <h2 className="text-base font-semibold">Email threads</h2>
            <div className="mt-3 grid gap-3">
              {detail.threads.map((thread) => (
                <div key={thread.id} className="rounded-md border border-border p-3">
                  <p className="text-sm font-medium">{thread.subject}</p>
                  <p className="text-xs text-muted">{thread.lastMessageAt.toISOString()}</p>
                  <div className="mt-2">
                    <ThreadSummaryButton threadId={thread.id} />
                  </div>
                </div>
              ))}
            </div>
          </section>
        </aside>
      </div>
    </main>
  );
}
