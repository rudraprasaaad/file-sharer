import Link from "next/link";
import { Container } from "./container";
import { LogoMark } from "../brand/logo-mark";
import { siteConfig } from "@/config/site";
import { Wordmark } from "../brand/workmark";
import { Route } from "next";

interface HeaderLink {
  readonly label: string;
  readonly href: Route;
}

interface SiteHeaderProps {
  links?: readonly HeaderLink[];
}

const DEFAULT_LINKS: readonly HeaderLink[] = [
  { label: "How it works", href: "/#how-it-works" },
  { label: "Security", href: "/security" },
];

export function SiteHeader({ links = DEFAULT_LINKS }: SiteHeaderProps) {
  return (
    <header>
      <Container className="flex items-center justify-between py-4">
        <Link
          href="/"
          aria-label={`${siteConfig.name} home`}
          className="flex min-h-11 items-center gap-2.5 text-base font-semibold tracking-tight"
        >
          <LogoMark />
          <Wordmark />
        </Link>

        <nav aria-label="Primary" className="flex items-center">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-muted hover:text-ink flex min-h-11 items-center px-2.5 text-sm transition-colors duration-150"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </Container>
    </header>
  );
}
