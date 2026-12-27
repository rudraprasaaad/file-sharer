import type { ReactNode } from "react";
import { Container } from "@/components/layout/container";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { cn } from "@/lib/cn";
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
        <Container className="flex flex-wrap items-start gap-x-14 gap-y-8 pb-16 pt-10">
          <nav
            aria-labelledby="on-this-page"
            className="flex max-w-60 flex-[1_1_200px] flex-col gap-1"
          >
            <h2
              id="on-this-page"
              className="text-muted px-3 pb-1.5 text-xs font-semibold"
            >
              On this page
            </h2>
            <ul className="flex flex-col">
              {sections.map((section) => (
                <li key={section.id}>
                  <a
                    href={`#${section.id}`}
                    className="text-muted hover:bg-placeholder hover:text-ink block rounded-lg px-3 py-2 text-sm transition-colors duration-150"
                  >
                    {section.navLabel ?? section.title}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <article className="gap-4.5 max-w-180 flex min-w-0 flex-[1_1_min(100%,480px)] flex-col">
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
