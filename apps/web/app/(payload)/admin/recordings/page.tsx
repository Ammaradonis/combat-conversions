import { desc } from "drizzle-orm";
import { connection } from "next/server";

import { Card, CardContent, CardHeader, CardTitle, Container, Section } from "@cc/ui";
import { dbReplica } from "@cc/db/client";
import { comparatorRecordings } from "@cc/db/schema";

import { RecordingPlayer } from "./recording-player";

export default async function RecordingsPage() {
  await connection();
  const rows = await dbReplica
    .select()
    .from(comparatorRecordings)
    .orderBy(desc(comparatorRecordings.createdAt))
    .limit(12)
    .catch(() => []);

  const recordings = rows.length > 0 ? rows : demoRecordings();

  return (
    <Section className="py-10">
      <Container className="grid gap-6">
        <div>
          <p className="text-sm font-medium text-accent">Phase 6 rrweb playback</p>
          <h1 className="mt-2 font-display text-4xl font-semibold">Comparator Recordings</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
            Chunks are HMAC-signed by the recording endpoint. When rrweb is available client-side, the same stream can be handed to rrweb-player; the fallback player keeps PostHog-style markers visible in local verification.
          </p>
        </div>
        <div className="grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="grid gap-3">
            {recordings.map((recording) => (
              <Card key={recording.recordingId}>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">{recording.recordingId}</CardTitle>
                </CardHeader>
                <CardContent className="grid gap-1 text-sm text-muted">
                  <span>Session: {recording.sessionId}</span>
                  <span>Chunks: {recording.chunkCount}</span>
                  <span>Storage: {recording.storageKey}</span>
                </CardContent>
              </Card>
            ))}
          </div>
          <RecordingPlayer recordingId={recordings[0]?.recordingId ?? "demo-recording"} events={recordingEvents(recordings[0]?.events)} />
        </div>
      </Container>
    </Section>
  );
}

function recordingEvents(events: unknown) {
  if (Array.isArray(events) && events.length > 0) return events;
  return [
    { type: "comparator_mode_changed", timestamp: 0, data: { newMode: "split" } },
    { type: "comparator_dragged", timestamp: 4200, data: { finalRatio: 28 } },
    { type: "cc:scroll", timestamp: 8600, data: { side: "new", ratio: 0.45 } },
  ];
}

function demoRecordings() {
  return [
    {
      recordingId: "demo-recording",
      sessionId: "demo-session",
      chunkCount: 2,
      storageKey: "recordings/demo/demo-session/local.json.zst",
      events: recordingEvents(null),
    },
  ];
}
