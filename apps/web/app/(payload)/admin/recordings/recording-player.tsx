"use client";

import * as React from "react";

import { Button, Card, CardContent, CardHeader, CardTitle } from "@cc/ui";

type RecordingPlayerProps = {
  recordingId: string;
  events: unknown[];
};

export function RecordingPlayer({ recordingId, events }: RecordingPlayerProps) {
  const [index, setIndex] = React.useState(0);
  const activeEvent = events[index] ?? null;

  React.useEffect(() => {
    if (events.length === 0) return;
    const interval = window.setInterval(() => {
      setIndex((current) => (current + 1) % events.length);
    }, 1000);
    return () => window.clearInterval(interval);
  }, [events.length]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Playback markers</CardTitle>
      </CardHeader>
      <CardContent className="grid gap-4">
        <div className="rounded-md border border-border bg-accent-soft p-4 font-mono text-xs text-fg">
          {JSON.stringify(activeEvent ?? { recordingId, event: "No chunks stored yet" }, null, 2)}
        </div>
        <div className="flex flex-wrap gap-2">
          {events.map((event, eventIndex) => (
            <Button
              key={`${recordingId}-${eventIndex}`}
              size="sm"
              variant={eventIndex === index ? "default" : "outline"}
              onClick={() => setIndex(eventIndex)}
            >
              {markerLabel(event, eventIndex)}
            </Button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function markerLabel(event: unknown, index: number) {
  if (event && typeof event === "object" && "type" in event) {
    return String((event as { type: unknown }).type);
  }
  return `Marker ${index + 1}`;
}
