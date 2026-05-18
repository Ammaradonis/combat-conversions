import { ArrowRight } from "lucide-react";

import { Button, Container, Input, NicheBadge } from "@cc/ui";

import { createFooterNewsletterLead } from "./newsletter-actions";

import { ViewTransitionLink } from "@/components/navigation/view-transition-link";


const footerColumns = [
  {
    title: "Niches",
    links: [
      ["BJJ websites", "/services/bjj-website-revamps"],
      ["MMA gym websites", "/services/mma-gym-websites"],
      ["Muay Thai sites", "/services/muay-thai-websites"],
      ["Karate school sites", "/services/karate-school-websites"],
    ],
  },
  {
    title: "Locations",
    links: [
      ["San Diego", "/locations/san-diego"],
      ["Los Angeles", "/locations/los-angeles"],
      ["Orange County", "/locations/orange-county"],
      ["Austin", "/locations/austin"],
    ],
  },
  {
    title: "Company",
    links: [
      ["Work", "/work"],
      ["Process", "/process"],
      ["Journal", "/journal"],
      ["About", "/about"],
    ],
  },
  {
    title: "Legal",
    links: [
      ["Privacy", "/legal/privacy"],
      ["Terms", "/legal/terms"],
      ["Accessibility", "/legal/accessibility"],
      ["Security", "/security"],
    ],
  },
  {
    title: "Social",
    links: [
      ["LinkedIn", "https://www.linkedin.com/company/combat-conversions"],
      ["GitHub", "https://github.com/combat-conversions"],
      ["Email", "mailto:alkhdrmamwn45@gmail.com"],
    ],
  },
] as const;

const COPYRIGHT_YEAR = 2026;

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-bg">
      <Container className="grid gap-12 py-16">
        <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr] lg:items-start">
          <div className="max-w-xl">
            <NicheBadge>San Diego martial arts web revamps</NicheBadge>
            <h2 className="mt-5 font-display text-3xl font-semibold tracking-normal">
              Drag the divider before the sales call.
            </h2>
            <p className="mt-3 text-sm leading-6 text-muted">
              Practical teardown notes, launch checklists, and conversion patterns for academy owners.
            </p>
          </div>
          <form action={createFooterNewsletterLead} className="grid gap-3 rounded-md border border-border bg-accent-soft/45 p-4">
            <div className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
              <Input name="name" placeholder="Name" autoComplete="name" />
              <Input name="email" placeholder="Email" type="email" autoComplete="email" required />
              <input type="hidden" name="consentMarketing" value="true" />
              <Button type="submit" className="sm:w-12" aria-label="Join newsletter">
                <ArrowRight className="size-4" />
              </Button>
            </div>
          </form>
        </div>
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-5">
          {footerColumns.map((column) => (
            <div key={column.title}>
              <h3 className="text-sm font-semibold">{column.title}</h3>
              <ul className="mt-4 grid gap-2">
                {column.links.map(([label, href]) => (
                  <li key={href}>
                    <ViewTransitionLink
                      href={href}
                      className="text-sm text-muted transition hover:text-fg"
                      target={href.startsWith("http") ? "_blank" : undefined}
                      rel={href.startsWith("http") ? "noreferrer" : undefined}
                    >
                      {label}
                    </ViewTransitionLink>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="flex flex-col gap-3 border-t border-border pt-6 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
          <span>© {COPYRIGHT_YEAR} Combat Conversions. San Diego, CA.</span>
          <span>Live iframe portfolio. Custom booking. Owned CRM.</span>
        </div>
      </Container>
    </footer>
  );
}
