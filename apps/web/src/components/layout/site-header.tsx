import Link from "next/link";
import { Container } from "./container";
import { LogoMark } from "../brand/logo-mark";
import { siteConfig } from "@/config/site";
import { Wordmark } from "../brand/workmark";

export function SiteHeader() {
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
            href="/#how-it-works"
            className="text-muted hover:text-ink flex min-h-11 items-center px-2.5 text-sm transition-colors duration-150"
          >
            How it works
          </Link>
        </nav>
      </Container>
    </header>
  );
}
