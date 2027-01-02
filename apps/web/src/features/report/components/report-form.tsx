import { useEffect, useRef, type SubmitEvent } from "react";
import {
  MAX_REPORT_DETAILS_CHARS,
  REPORT_REASONS,
  type ReportReason,
} from "@file-sharer/shared";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import type { ReportProblem } from "../describe-report-problem";
import { reasonLabel } from "../report-reasons";
import { PoliceNote } from "./police-note";
import { ReportError } from "./report-error";

interface ReportFormProps {
  titleId: string;
  reason: ReportReason | null;
  details: string;
  problem: ReportProblem;
  attempt: number;
  sending: boolean;
  onReason: (reason: ReportReason) => void;
  onDetails: (details: string) => void;
  onSubmit: () => void;
  onCancel: () => void;
}

export function ReportForm({
  titleId,
  reason,
  details,
  problem,
  attempt,
  sending,
  onReason,
  onDetails,
  onSubmit,
  onCancel,
}: ReportFormProps) {
  const firstReasonRef = useRef<HTMLInputElement>(null);
  const detailsRef = useRef<HTMLTextAreaElement>(null);
  const problemField = problem?.field;

  useEffect(() => {
    if (problemField === "reason") firstReasonRef.current?.focus();
    if (problemField === "details") detailsRef.current?.focus();
  }, [problemField, attempt]);

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSubmit();
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="relative flex flex-col gap-5"
    >
      <div className="flex flex-col gap-2">
        <h2
          id={titleId}
          className="text-[22px] font-bold leading-tight tracking-[-0.03em]"
        >
          Report this transfer
        </h2>
        <p className="text-muted text-[15px] leading-[1.55]">
          We can’t open these files ourselves, so tell us what’s wrong with
          them.
        </p>
      </div>

      <fieldset
        aria-describedby={
          problemField === "reason" ? "report-reason-error" : undefined
        }
        className="flex min-w-0 flex-col gap-2"
      >
        <legend className="text-muted mb-2 text-xs font-medium">
          What’s the problem?
        </legend>
        <div className="grid grid-cols-2 gap-2">
          {REPORT_REASONS.map((value, index) => (
            <label
              key={value}
              className="bg-canvas has-checked:bg-accent/8 has-checked:shadow-[inset_0_0_0_1.5px_var(--color-accent)] has-focus-visible:outline-accent has-focus-visible:outline-2 has-focus-visible:outline-offset-2 min-h-11.5 flex cursor-pointer items-center gap-2 rounded-xl px-2.5 py-2 text-sm font-medium leading-[1.3] shadow-[inset_0_0_0_1px_var(--color-line)] transition-[background-color,box-shadow] duration-150"
            >
              <input
                ref={index === 0 ? firstReasonRef : undefined}
                type="radio"
                name="reason"
                value={value}
                checked={reason === value}
                onChange={() => onReason(value)}
                className="accent-accent size-4 shrink-0 focus-visible:outline-none"
              />
              {reasonLabel(value)}
            </label>
          ))}
        </div>
        {problem?.field === "reason" && (
          <ReportError
            key={attempt}
            id="report-reason-error"
            message={problem.message}
          />
        )}
      </fieldset>

      <div
        aria-live="polite"
        className={cn(reason !== "child-safety" && "sr-only")}
      >
        {reason === "child-safety" && <PoliceNote />}
      </div>

      <div className="flex flex-col gap-1.5">
        <div className="text-muted flex justify-between gap-3 text-xs font-medium">
          <label htmlFor="report-details">Anything to add? (optional)</label>
          <span className="tabular-nums">
            {details.length}/{MAX_REPORT_DETAILS_CHARS}
          </span>
        </div>
        <textarea
          ref={detailsRef}
          id="report-details"
          rows={3}
          maxLength={MAX_REPORT_DETAILS_CHARS}
          value={details}
          readOnly={sending}
          onChange={(event) => onDetails(event.target.value)}
          aria-invalid={problemField === "details"}
          aria-describedby="report-details-help"
          className="bg-canvas text-ink aria-invalid:shadow-[inset_0_0_0_1.5px_var(--color-ink)] w-full resize-y rounded-xl px-3.5 py-3 text-base leading-[1.4] shadow-[inset_0_0_0_1px_var(--color-line)]"
        />
        <div id="report-details-help">
          {problem?.field === "details" ? (
            <ReportError key={attempt} message={problem.message} />
          ) : (
            <p className="text-muted text-[13px] leading-normal">
              Don’t paste the link. It contains the key.
            </p>
          )}
        </div>
      </div>

      <p className="text-muted text-[13px] leading-normal">
        We save the reason, your note and the transfer’s ID. We don’t save your
        IP address.
      </p>

      <div className="flex flex-col gap-2.5">
        {problem?.field === "form" && (
          <ReportError key={attempt} message={problem.message} />
        )}
        <div className="flex gap-2">
          <Button variant="outline" size="lg" onClick={onCancel}>
            Cancel
          </Button>
          <Button
            type="submit"
            size="lg"
            aria-disabled={sending}
            className="flex-1 aria-disabled:opacity-50"
          >
            {sending ? "Sending…" : "Send report"}
          </Button>
        </div>
      </div>
    </form>
  );
}
