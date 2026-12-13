import Link from "next/link";
import { LogoMark } from "@/components/brand/logo-mark";
import { Container } from "@/components/layout/container";
import { cn } from "@/lib/cn";
import { siteConfig } from "@/config/site";
import { Wordmark } from "../brand/workmark";

const KEY_SEGMENTS = [
  { text: "nE4vR9pLq2xT8sWm", className: "" },
  { text: "Kd3ZbH7cYf0Ja6Ue", className: "blur-[0.4px] opacity-85" },
  { text: "Q5rG1tVo9iNw2XsL", className: "blur-[0.9px] opacity-70" },
  { text: "8pAh4MyC3gDk7BzF", className: "blur-[1.5px] opacity-55" },
  { text: "0uRe6TjS1qPn5WvO", className: "blur-[2.2px] opacity-42" },
  { text: "2lIx9EaHm4KcZ8dY", className: "blur-[3px] opacity-32" },
  { text: "b3Ns7GfJt0Ur6Qe1", className: "blur-[4px] opacity-24" },
  { text: "VwL5pXo9Ai2", className: "blur-[5px] opacity-18" },
] as const;

export function SiteFooter() {
  return (
    <footer className="mt-12">
      <Container className="flex flex-col">
        <div className="flex flex-wrap justify-between gap-10 px-2 pb-8 pt-10">
          <div className="max-w-90 flex flex-[1_1_280px] flex-col gap-3.5">
            <span className="flex items-center gap-2.5 text-base font-semibold tracking-tight">
              <LogoMark className="size-6" />
              <Wordmark />
            </span>
            <p className="text-muted text-sm leading-relaxed">
              {siteConfig.tagline}
            </p>
          </div>

          <nav aria-label="Footer" className="flex flex-wrap gap-14">
            {siteConfig.footerNav.map((column) => (
              <div key={column.title} className="min-w-35 flex flex-col gap-1">
                <h2 className="text-muted pb-1.5 text-xs font-semibold">
                  {column.title}
                </h2>
                <ul className="flex flex-col gap-1">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        href={link.href}
                        className="hover:text-accent inline-flex min-h-8 items-center text-sm transition-colors duration-150"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div
          aria-hidden
          className="flex items-center overflow-hidden whitespace-nowrap px-2 font-mono text-[13px] tracking-[0.04em]"
        >
          <span className="text-muted">/t/k7Qm2xVb</span>
          <span className="bg-accent text-accent-ink mx-0.5 rounded px-1">
            #
          </span>
          {KEY_SEGMENTS.map((segment) => (
            <span key={segment.text} className={cn(segment.className)}>
              {segment.text}
            </span>
          ))}
        </div>

        <p className="text-muted py-4.5 px-2 text-[13px]">
          © {new Date().getFullYear()} {siteConfig.name}
        </p>

        <svg
          aria-hidden
          viewBox="0 0 1000 133"
          className="text-placeholder mt-2 block w-full select-none"
        >
          <text
            x="0"
            y="155"
            textLength="1000"
            lengthAdjust="spacing"
            className="fill-current font-sans font-bold"
            fontSize="190"
          >
            {siteConfig.name.toLowerCase()}#
          </text>
        </svg>
      </Container>
    </footer>
  );
}
