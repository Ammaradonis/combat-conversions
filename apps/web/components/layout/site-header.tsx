"use client";

import * as React from "react";

import { useRouter } from "next/navigation";

import { Menu, Search, X } from "lucide-react";

import { Button, CommandPalette, Container } from "@cc/ui";

import { runViewTransition, ViewTransitionLink } from "@/components/navigation/view-transition-link";
import { SUGGESTED_QUERIES, buildPaletteEntries } from "@/lib/content/palette-entries";

const navItems = [
  ["Work", "/work"],
  ["Services", "/services"],
  ["Process", "/process"],
  ["Journal", "/journal"],
  ["About", "/about"],
] as const;

export function SiteHeader() {
  const router = useRouter();
  const [hidden, setHidden] = React.useState(false);
  const [menuOpen, setMenuOpen] = React.useState(false);
  const [commandOpen, setCommandOpen] = React.useState(false);
  const entries = React.useMemo(() => buildPaletteEntries(), []);

  React.useEffect(() => {
    let lastY = window.scrollY;
    function onScroll() {
      const nextY = window.scrollY;
      setHidden(nextY > 96 && nextY > lastY);
      lastY = nextY;
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  React.useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setCommandOpen((value) => !value);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const navigate = React.useCallback(
    (href: string) => {
      setMenuOpen(false);
      setCommandOpen(false);
      runViewTransition(() => router.push(href));
    },
    [router],
  );

  return (
    <>
      <header
        className={`sticky top-0 z-40 border-b border-border bg-bg/78 backdrop-blur-xl transition-transform duration-300 ease-[var(--ease-primary)] ${
          hidden ? "-translate-y-full" : "translate-y-0"
        }`}
      >
        <Container className="flex h-16 items-center justify-between gap-4">
          <ViewTransitionLink href="/" className="font-display text-lg font-semibold tracking-normal">
            Combat Conversions
          </ViewTransitionLink>
          <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
            {navItems.map(([label, href]) => (
              <ViewTransitionLink
                key={href}
                href={href}
                className="rounded-md px-3 py-2 text-sm font-medium text-muted transition hover:bg-accent-soft hover:text-fg"
              >
                {label}
              </ViewTransitionLink>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              aria-label="Search (Cmd+K)"
              onClick={() => setCommandOpen(true)}
              className="hidden md:inline-flex"
            >
              <Search className="size-4" />
            </Button>
            <Button className="hidden md:inline-flex" onClick={() => navigate("/book/founder/discovery-call")}>
              Book a Call
            </Button>
            <Button variant="outline" size="icon" className="md:hidden" aria-label="Menu" onClick={() => setMenuOpen((value) => !value)}>
              {menuOpen ? <X className="size-4" /> : <Menu className="size-4" />}
            </Button>
          </div>
        </Container>
        {menuOpen ? (
          <Container className="grid gap-2 pb-4 md:hidden">
            {navItems.map(([label, href]) => (
              <ViewTransitionLink key={href} href={href} className="rounded-md px-3 py-2 text-sm font-medium hover:bg-accent-soft" onClick={() => setMenuOpen(false)}>
                {label}
              </ViewTransitionLink>
            ))}
            <ViewTransitionLink
              href="/book/founder/discovery-call"
              className="rounded-md bg-accent px-3 py-2 text-sm font-medium text-bg"
              onClick={() => setMenuOpen(false)}
            >
              Book a Call
            </ViewTransitionLink>
          </Container>
        ) : null}
      </header>
      <CommandPalette
        open={commandOpen}
        onOpenChange={setCommandOpen}
        entries={entries}
        suggested={SUGGESTED_QUERIES}
        onNavigate={navigate}
      />
    </>
  );
}
