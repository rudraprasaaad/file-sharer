import { findReportDetailsProblem } from "@file-sharer/shared";
import { ApiError } from "@/lib/api/api-client";
import { describeWait, retryAfterSeconds } from "@/lib/api/retry-after";

export type ReportProblem = {
  readonly field: "reason" | "details" | "form";
  readonly message: string;
} | null;

const LINK_MESSAGE =
  "That looks like a link or a key. Please remove it. We already know which transfer you’re reporting.";

export const MISSING_REASON: ReportProblem = {
  field: "reason",
  message: "Pick a reason first.",
};

export function findNoteProblem(details: string): ReportProblem {
  const problem = findReportDetailsProblem(details);
  if (problem === null) return null;
  return {
    field: "details",
    message:
      problem === "control-characters"
        ? "Your note has characters we can’t use. Please type it again."
        : LINK_MESSAGE,
  };
}

function rejectedDetails(error: ApiError): boolean {
  const body = error.details;
  if (typeof body !== "object" || body === null || !("issues" in body))
    return false;
  return (
    Array.isArray(body.issues) &&
    body.issues.some(
      (issue: { path?: unknown } | null) => issue?.path === "details",
    )
  );
}

export function describeReportError(error: unknown): ReportProblem {
  if (error instanceof ApiError) {
    if (error.status === 429)
      return {
        field: "form",
        message: `You’ve sent several reports. Try again ${describeWait(retryAfterSeconds(error))}.`,
      };
    if (error.status === 400 && rejectedDetails(error))
      return { field: "details", message: LINK_MESSAGE };
  }
  return {
    field: "form",
    message: "Your report wasn’t sent. Check your connection and try again.",
  };
}
