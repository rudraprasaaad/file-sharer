import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { PoliceNote } from "./police-note";

interface ReportSentProps {
  titleId: string;
  childSafety: boolean;
  onDone: () => void;
}

export function ReportSent({ titleId, childSafety, onDone }: ReportSentProps) {
  const doneRef = useRef<HTMLButtonElement>(null);
  useEffect(() => doneRef.current?.focus(), []);

  return (
    <div className="animate-swap flex flex-col gap-5">
      <span
        aria-hidden
        className="bg-accent animate-check flex size-11 items-center justify-center rounded-full"
      >
        <svg
          viewBox="0 0 24 24"
          className="stroke-accent-ink size-5.5 fill-none"
          strokeWidth={2.6}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="m5 12.5 4.5 4.5L19 7.5" />
        </svg>
      </span>
      <div id="report-sent-message" className="flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <h2
            id={titleId}
            className="text-[22px] font-bold leading-tight tracking-[-0.03em]"
          >
            Report sent
          </h2>
          <p className="text-muted text-[15px] leading-[1.55]">
            We’ll review it. Until then, the files stay available to anyone with
            the link.
          </p>
        </div>
        {childSafety && <PoliceNote />}
      </div>
      <Button
        ref={doneRef}
        variant="ink"
        size="lg"
        onClick={onDone}
        aria-describedby="report-sent-message"
      >
        Done
      </Button>
    </div>
  );
}
