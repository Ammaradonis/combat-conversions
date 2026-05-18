import { notFound } from "next/navigation";
import Link from "next/link";

import type { Metadata } from "next";

import { Badge, Container, HeroFrame, Section } from "@cc/ui";

import { JOURNAL_POSTS, getJournalPostBySlug } from "@/lib/content/journal";

type Params = { slug: string };

export async function generateStaticParams(): Promise<Params[]> {
  return JOURNAL_POSTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const post = getJournalPostBySlug(slug);
  if (!post) return { title: "Post not found" };
  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: `/journal/${post.slug}` },
    openGraph: {
      title: post.title,
      description: post.excerpt,
      type: "article",
      url: `/journal/${post.slug}`,
      publishedTime: post.publishedAt,
      tags: post.tags,
      images: [`/api/og/journal?slug=${post.slug}`],
    },
  };
}

// Minimal markdown renderer — paragraphs and headings only. The Phase 8
// upgrade swaps this for next-mdx-remote-client + rehype-pretty-code + shiki
// with custom Lexical blocks (ComparatorEmbed, etc.).
function renderMarkdown(input: string): React.ReactNode[] {
  const lines = input.split("\n");
  const blocks: React.ReactNode[] = [];
  let buffer: string[] = [];
  function flushParagraph() {
    if (buffer.length === 0) return;
    const text = buffer.join(" ").trim();
    buffer = [];
    if (!text) return;
    // basic link parsing for [text](url)
    const parts: React.ReactNode[] = [];
    const regex = /\[([^\]]+)\]\(([^)]+)\)/g;
    let lastIndex = 0;
    let match: RegExpExecArray | null;
    let key = 0;
    while ((match = regex.exec(text))) {
      if (match.index > lastIndex) parts.push(text.slice(lastIndex, match.index));
      parts.push(
        <Link key={`${blocks.length}-${key++}`} href={match[2]!} className="text-accent underline-offset-4 hover:underline">
          {match[1]}
        </Link>,
      );
      lastIndex = regex.lastIndex;
    }
    if (lastIndex < text.length) parts.push(text.slice(lastIndex));
    blocks.push(<p key={`p-${blocks.length}`} className="text-base leading-7 text-fg/90">{parts}</p>);
  }
  for (const raw of lines) {
    const line = raw.trimEnd();
    if (line.startsWith("## ")) {
      flushParagraph();
      blocks.push(<h2 key={`h-${blocks.length}`} className="mt-8 font-display text-2xl font-semibold">{line.slice(3)}</h2>);
    } else if (line.startsWith("- ")) {
      flushParagraph();
      blocks.push(<li key={`l-${blocks.length}`} className="ml-6 list-disc text-base leading-7 text-fg/90">{line.slice(2)}</li>);
    } else if (!line) {
      flushParagraph();
    } else {
      buffer.push(line);
    }
  }
  flushParagraph();
  return blocks;
}

export default async function JournalPostPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const post = getJournalPostBySlug(slug);
  if (!post) notFound();

  const articleLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.excerpt,
    datePublished: post.publishedAt,
    author: { "@type": "Organization", name: "Combat Conversions" },
    publisher: { "@type": "Organization", name: "Combat Conversions" },
    keywords: post.tags.join(", "),
  };

  return (
    <main>
      <script type="application/ld+json" suppressHydrationWarning dangerouslySetInnerHTML={{ __html: JSON.stringify(articleLd) }} />
      <HeroFrame className="min-h-[44dvh]">
        <Container className="relative z-10 grid min-h-[44dvh] content-center gap-4 py-20">
          <nav aria-label="breadcrumb" className="flex items-center gap-1.5 text-xs text-muted">
            <Link href="/journal" className="hover:text-fg">Journal</Link>
            <span aria-hidden>/</span>
            <span className="text-fg">{post.title}</span>
          </nav>
          <div className="flex flex-wrap gap-2">
            <Badge variant="secondary">{post.kind.replace("-", " ")}</Badge>
            {post.tags.map((tag) => (
              <Badge key={tag} variant="outline">{tag}</Badge>
            ))}
            <span className="text-xs text-muted">{post.readingMinutes} min read</span>
          </div>
          <h1 className="max-w-4xl font-display text-4xl font-semibold leading-tight md:text-6xl">{post.title}</h1>
          <p className="max-w-3xl text-lg leading-8 text-muted">{post.excerpt}</p>
        </Container>
      </HeroFrame>
      <Section className="py-14">
        <Container size="narrow" className="grid gap-4">
          <article className="grid gap-4">{renderMarkdown(post.body)}</article>
        </Container>
      </Section>
    </main>
  );
}
