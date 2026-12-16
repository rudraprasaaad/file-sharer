import { buttonClassName } from "@/components/ui/button-variants";
import { cn } from "@/lib/cn";
import Link from "next/link";

const CARD =
  "flex flex-col gap-5 rounded-[20px] bg-surface p-7 ring-1 ring-line";

export function OpeningCard() {
  return (
    <section aria-busy="true" className={cn(CARD, "animate-swap shadow-card")}>
      <h1 className="text-[22px] font-bold tracking-[-0.03rem]">
        Opening your files...
      </h1>
      <div aria-hidden className="flex flex-col gap-2.5">
        {[0, 1].map((row) => (
          <div key={row} className="flex items-center gap-3">
            <span className="bg-placeholder size-9 animate-pulse rounded-lg" />
            <span className="flex flex-1 flex-col gap-1.5">
              <span className="bg-placeholder h-2.5 w-3/5 animate-pulse rounded" />
              <span className="bg-placeholder h-2 w-1/3 animate-pulse rounded" />
            </span>
          </div>
        ))}
      </div>
      <p className="bg-canvas text-muted rounded-xl p-3.5 font-mono text-xs">
        Reading the key from link an decrypting the file names, here in your
        browser.
      </p>
    </section>
  );
}

export function UnavailableCard() {
  return (
    <section className={cn(CARD, "animate-swap items-center text-center")}>
      <svg
        aria-hidden
        viewBox="0 0 96 96"
        className="stroke-placeholder size-24 fill-none"
        strokeWidth={7}
      >
        <circle cx="48" cy="48" r="38" />
      </svg>
      <div className="max-w-95 flex flex-col gap-2">
        <h1 className="text-[22px] font-bold tracking-[-0.03em]">
          This link isn’t available
        </h1>
        <p className="text-muted text-[15px] leading-relaxed">
          It has expired, or it never existed. Expired files are deleted for
          good, so ask the sender for a new link.
        </p>
      </div>
      <Link
        href="/"
        className={buttonClassName({ variant: "ink", size: "lg" })}
      >
        Send your own files
      </Link>
    </section>
  );
}

export function IncompleteLinkCard() {
  return (
    <section className={cn(CARD, "animate-swap text-center")}>
      <div
        aria-hidden
        className="bg-canvas flex items-center self-center rounded-xl px-3.5 py-2.5 font-mono text-[13px]"
      >
        <span className="text-muted">/t/k7Qm2xVb</span>
        <span className="bg-accent text-accent-ink rounded-l px-1">
          #nE4vR9
        </span>
        <span className="w-18 border-line-strong h-5 rounded-r border-[1.5px] border-l-0 border-dashed" />
      </div>
      <div className="flex flex-col gap-2">
        <h1 className="text-[22px] font-bold tracking-[-0.03em]">
          This link is incomplete
        </h1>
        <p className="text-muted text-[15px] leading-relaxed">
          Everything after the # is the key, and part of it is missing or wrong.
          It usually gets cut off when copying. Ask the sender to send the whole
          link again.
        </p>
      </div>
    </section>
  );
}

export function TamperedCard({ onBack }: { onBack: () => void }) {
  return (
    <section role="alert" className={cn(CARD, "animate-swap text-center")}>
      <div className="flex flex-col gap-2">
        <h1 className="text-[22px] font-bold tracking-[-0.03em]">
          This file was changed after it was sent
        </h1>
        <p className="text-muted text-[15px] leading-relaxed">
          One piece doesn’t match what the sender encrypted, so we stopped.
          Nothing was saved to your device. Ask the sender to share it again.
        </p>
      </div>
      <button
        type="button"
        onClick={onBack}
        className={buttonClassName({
          variant: "outline",
          className: "self-center",
        })}
      >
        Back to the files
      </button>
    </section>
  );
}

export function ErrorCard({ message }: { message: string }) {
  return (
    <section role="alert" className={cn(CARD, "animate-swap")}>
      <h1 className="text-[22px] font-bold tracking-[-0.03em]">
        Something went wrong
      </h1>
      <p className="text-muted text-[15px] leading-relaxed">{message}</p>
    </section>
  );
}
