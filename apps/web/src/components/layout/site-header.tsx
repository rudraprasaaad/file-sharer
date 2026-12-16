import Link from "next/link";
import { Container } from "./container";
import { LogoMark } from "../brand/logo-mark";
import { siteConfig } from "@/config/site";
import { Wordmark } from "../brand/workmark";
import { Route } from "next";

interface SiteHeaderProps {
  link?: { label: string; href: Route };
}

export function SiteHeader({
  link = { label: "How it works", href: "/#how-it-works" },
}: SiteHeaderProps) {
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

        <nav aria-label="Primary">
          <Link
            href={link.href}
            className="text-muted hover:text-ink flex min-h-11 items-center px-2.5 text-sm transition-colors duration-150"
          >
            {link.label}
          </Link>
        </nav>
      </Container>
    </header>
  );
}
