import Link from "next/link";
import { LIMITS } from "@file-sharer/shared";
import { Container } from "@/components/layout/container";
import { formatMiB } from "@/lib/format-bytes";
import { BentoTile } from "./bento-tile";
import { ExpiryVisual } from "./expiry-visual";
import { KeyVisual } from "./key-visual";
import { NoAccountVisual } from "./no-account-visual";
import { SealedVisual } from "./sealed-visual";

export function HowItWorks() {
  return (
    <section id="how-it-works" aria-labelledby="how-it-works-title">
      <Container className="flex flex-col gap-7 pb-14">
        <h2
          id="how-it-works-title"
          className="text-[32px] font-bold tracking-[-0.035em]"
        >
          What happens to your file
        </h2>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-6">
          <BentoTile
            className="md:col-span-4"
            title="Locked before it leaves your device"
            description="Your files are scrambled on your own device before they upload. If anyone changes a single piece along the way, it won’t open."
            detail={`AES-256-GCM · ${formatMiB(LIMITS.defaultChunkBytes)} chunks · each chunk bound to its place`}
          >
            <SealedVisual />
          </BentoTile>

          <BentoTile
            className="md:col-span-2"
            title="Only your link can unlock it"
            description="The key is part of the link you share, and it never reaches us. So we can’t open your files."
            detail="key in the URL #fragment · never sent to a server"
          >
            <KeyVisual />
          </BentoTile>

          <BentoTile
            className="md:col-span-2"
            title="Gone on time"
            description="Pick an hour, a day or a week. Then the link stops working and the files are deleted."
            detail="auto-cleanup · 8-day storage backstop"
          >
            <ExpiryVisual />
          </BentoTile>

          <BentoTile
            className="md:col-span-4"
            title="No account, no tracking"
            description="Nothing to sign up for. No cookies, no analytics, no ads."
            detail="no third-party scripts on the page that holds your key"
          >
            <NoAccountVisual />
          </BentoTile>
        </div>

        <Link
          href="/security"
          className="text-accent inline-flex min-h-11 items-center gap-1.5 self-start text-[15px] font-medium underline-offset-4 hover:underline"
        >
          Read the full security model
          <svg
            viewBox="0 0 24 24"
            aria-hidden
            className="size-4 fill-none stroke-current"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </Link>
      </Container>
    </section>
  );
}
