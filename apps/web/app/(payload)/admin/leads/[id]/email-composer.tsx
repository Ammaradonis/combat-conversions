"use client";

import * as React from "react";

import { Button, Select, Textarea, Input, toast } from "@cc/ui";

type TemplateOption = {
  slug: string;
  name: string;
};

export function EmailComposer({
  leadId,
  to,
  templates,
}: {
  leadId: string;
  to: string;
  templates: TemplateOption[];
}) {
  const [pending, setPending] = React.useState(false);
  const [templateSlug, setTemplateSlug] = React.useState("");

  async function send(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    const formData = new FormData(event.currentTarget);
    const response = await fetch("/api/crm/email/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        leadId,
        to,
        templateSlug: templateSlug || undefined,
        subject: formData.get("subject"),
        body: formData.get("body"),
        variables: { email: to },
      }),
    });
    setPending(false);
    if (!response.ok) {
      toast({ title: "Email failed", intent: "destructive" });
      return;
    }
    toast({ title: "Email sent", intent: "success" });
    event.currentTarget.reset();
  }

  return (
    <form className="rounded-md border border-border bg-bg p-4 shadow-soft" onSubmit={send}>
      <h2 className="text-base font-semibold">Email composer</h2>
      <div className="mt-4 grid gap-3">
        <Select value={templateSlug} onChange={(event) => setTemplateSlug(event.currentTarget.value)}>
          <option value="">Freehand</option>
          {templates.map((template) => (
            <option key={template.slug} value={template.slug}>
              {template.name}
            </option>
          ))}
        </Select>
        <Input name="subject" placeholder="Subject" disabled={Boolean(templateSlug)} />
        <Textarea name="body" placeholder="Write the follow-up..." disabled={Boolean(templateSlug)} />
        <Button type="submit" disabled={pending}>
          Send email
        </Button>
      </div>
    </form>
  );
}
