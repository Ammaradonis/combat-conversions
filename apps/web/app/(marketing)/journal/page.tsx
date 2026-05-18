import type { Metadata } from "next";

import Link from "next/link";

import { Badge, Card, CardContent, Container, HeroFrame, Section } from "@cc/ui";

import { JOURNAL_POSTS } from "@/lib/content/journal";

export const metadata: Metadata = {
  title: "Journal — martial-arts website playbooks and teardowns",
  description: "Behind-the-revamp stories, niche playbooks, and Core Web Vitals teardowns from the martial-arts website beat.",
  alternates: { canonical: "/journal" },
};

const KIND_LABEL: Record<string, string> = {
  "behind-revamp": "Behind the revamp",
  "niche-playbook": "Niche playbook",
  "performance-teardown": "Performance teardown",
};

export default function JournalIndexPage() {
  const sorted = [...JOURNAL_POSTS].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  return (
    <main>
      <HeroFrame className="min-h-[44dvh]">
        <Container className="relative z-10 grid min-h-[44dvh] content-center gap-4 py-20">
          <p className="text-sm font-medium text-accent">Journal</p>
          <h1 className="max-w-4xl font-display text-5xl font-semibold leading-none md:text-7xl">Notes from the dojo beat.</h1>
          <p className="max-w-2xl text-lg leading-8 text-muted">
            Behind-the-revamp stories, niche playbooks, and performance teardowns. Written for academy owners who want
            the work, not the marketing fluff.
          </p>
        </Container>
      </HeroFrame>
      <Section className="py-14">
        <Container>
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {sorted.map((post) => (
              <Link key={post.slug} href={`/journal/${post.slug}`} className="group">
                <Card className="h-full overflow-hidden transition group-hover:-translate-y-0.5 group-hover:shadow-overlay">
                  <CardContent className="grid gap-3 p-6">
                    <div className="flex items-baseline justify-between gap-3">
                      <Badge variant="secondary">{KIND_LABEL[post.kind] ?? "Post"}</Badge>
                      <span className="text-xs text-muted">{post.readingMinutes} min</span>
                    </div>
                    <h2 className="font-display text-xl font-semibold leading-tight">{post.title}</h2>
                    <p className="text-sm text-muted">{post.excerpt}</p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {post.tags.slice(0, 3).map((tag) => (
                        <span key={tag} className="rounded-full bg-accent-soft px-2 py-0.5 text-[10px] uppercase text-accent">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </Container>
      </Section>
    </main>
  );
}
