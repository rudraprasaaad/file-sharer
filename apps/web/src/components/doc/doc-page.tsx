import type { ReactNode } from "react";
import { Container } from "@/components/layout/container";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { cn } from "@/lib/cn";
import { DocNav } from "./doc-nav";
import s from "./doc-page.module.css";

export interface DocSection {
  readonly id: string;
  readonly title: string;
  readonly navLabel?: string;
  readonly content: ReactNode;
}

interface DocPageProps {
  eyebrow: string;
  title: string;
  lead: string;
  updated: string;
  sections: readonly DocSection[];
}

export function DocPage({
  eyebrow,
  title,
  lead,
  updated,
  sections,
}: DocPageProps) {
  return (
    <>
      <SiteHeader />
      <main id="main">
        <Container className="flex flex-col gap-8 pb-16 pt-10 min-[880px]:flex-row min-[880px]:items-start min-[880px]:gap-14">
          <DocNav
            items={sections.map(({ id, title, navLabel }) => ({
              id,
              label: navLabel ?? title,
            }))}
          />

          <article className="gap-4.5 max-w-180 flex w-full min-w-0 flex-col">
            <p className="text-accent font-mono text-xs uppercase tracking-[0.04em]">
              {eyebrow}
            </p>
            <h1 className="tracking-display text-[clamp(36px,4.5vw,48px)] font-bold leading-[1.08]">
              {title}
            </h1>
            <p className="text-muted text-lg leading-[1.6]">{lead}</p>
            <p className="text-muted text-[13px]">Last updated {updated}</p>

            {sections.map((section) => (
              <section
                key={section.id}
                aria-labelledby={section.id}
                className={cn(s.prose, "gap-4.5 flex min-w-0 flex-col")}
              >
                <h2
                  id={section.id}
                  className="mt-7 scroll-mt-6 text-2xl font-bold leading-tight tracking-[-0.03em]"
                >
                  {section.title}
                </h2>
                {section.content}
              </section>
            ))}
          </article>
        </Container>
      </main>
      <SiteFooter />
    </>
  );
}
