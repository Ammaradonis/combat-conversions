import Link from "next/link";

import { Badge, Card, CardContent } from "@cc/ui";
import { ArrowUpRight } from "lucide-react";

import type { DemoProject } from "@/lib/content/demo-projects";

export function RelatedProjects({ projects, heading = "Related projects" }: { projects: DemoProject[]; heading?: string }) {
  if (projects.length === 0) return null;
  return (
    <div className="grid gap-4">
      <h2 className="font-display text-2xl font-semibold">{heading}</h2>
      <div className="grid gap-4 md:grid-cols-3">
        {projects.map((project) => (
          <Link key={project.slug} href={`/work/${project.slug}`} className="group">
            <Card className="h-full overflow-hidden transition group-hover:-translate-y-0.5 group-hover:shadow-overlay">
              <CardContent className="grid gap-3 p-5">
                <div className="flex items-baseline justify-between gap-3">
                  <Badge variant="secondary" className="capitalize">{project.niche.replace("-", " ")}</Badge>
                  <ArrowUpRight className="size-4 text-muted transition group-hover:text-accent" />
                </div>
                <h3 className="font-display text-lg font-semibold leading-tight">{project.clientName}</h3>
                <p className="text-sm text-muted">{project.tagline}</p>
                <p className="text-xs font-medium text-accent">{project.conversionLift}</p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
