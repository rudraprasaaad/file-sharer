import { buttonClassName } from "@/components/ui/button-variants";
import { STATUS_CARD_CLASS, StatusCard } from "@/components/ui/status-card";
import { cn } from "@/lib/cn";
import Link from "next/link";
import type { OpeningStep } from "../use-receive-flow";
import { LeftoverNotice } from "./leftover-notice";

const CARD = STATUS_CARD_CLASS;

const OPENING_STEPS: readonly { step: OpeningStep; label: string }[] = [
  { step: "link", label: "Reading the link" },
  { step: "transfer", label: "Checking the transfer" },
  { step: "names", label: "Unlocking file names" },
];

export function OpeningCard({ step }: { step: OpeningStep }) {
  const current = OPENING_STEPS.findIndex((item) => item.step === step);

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
      <ol className="bg-canvas flex flex-col gap-2 rounded-xl p-3.5 text-[13px]">
        {OPENING_STEPS.map((item, index) => (
          <li
            key={item.step}
            aria-current={index === current ? "step" : undefined}
            className={cn(
              "flex items-center gap-2.5 transition-colors duration-150",
              index > current && "text-muted",
            )}
          >
            <span
              aria-hidden
              className={cn(
                "size-2 rounded-full",
                index > current ? "bg-placeholder" : "bg-accent",
                index === current && "animate-pulse",
              )}
            />
            {item.label}
          </li>
        ))}
      </ol>
    </section>
  );
}

export function UnavailableCard({ leftoverName }: { leftoverName?: string }) {
  return (
    <StatusCard
      title="This link isn’t available"
      description="It has expired, or it never existed. Expired files are deleted for good, so ask the sender for a new link."
      actions={
        <Link
          href="/"
          className={buttonClassName({ variant: "ink", size: "lg" })}
        >
          Send your own files
        </Link>
      }
      footnote={
        leftoverName ? (
          <p className="text-muted wrap-break-word max-w-95 text-[13px]">
            <LeftoverNotice name={leftoverName} />
          </p>
        ) : undefined
      }
    />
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

interface TamperedCardProps {
  leftoverName?: string;
  onBack: () => void;
}

export function TamperedCard({ leftoverName, onBack }: TamperedCardProps) {
  return (
    <section role="alert" className={cn(CARD, "animate-swap text-center")}>
      <div className="flex flex-col gap-2">
        <h1 className="text-[22px] font-bold tracking-[-0.03em]">
          This file was changed after it was sent
        </h1>
        <p className="text-muted text-[15px] leading-relaxed">
          One piece doesn’t match what the sender encrypted, so we stopped.
          {leftoverName
            ? "Nothing from it was saved."
            : "Nothing was saved to your device."}{" "}
          Ask the sender to share it again.
        </p>
        {leftoverName && (
          <p className="text-muted wrap-break-word text-[13px]">
            <LeftoverNotice name={leftoverName} />
          </p>
        )}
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
