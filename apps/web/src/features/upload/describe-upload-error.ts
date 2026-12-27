import { LIMITS } from "@file-sharer/shared";
import {
  UploadHttpError,
  UploadLinksExpiredError,
  UploadNetworkError,
} from "@/lib/upload/upload-errors";
import { ApiError } from "@/lib/api/api-client";
import { describeWait, retryAfterSeconds } from "@/lib/api/retry-after";

function rejectedPassword(error: ApiError): boolean {
  const body = error.details;
  if (typeof body !== "object" || body === null || !("issues" in body))
    return false;
  return (
    Array.isArray(body.issues) &&
    body.issues.some(
      (issue: { path?: unknown } | null) => issue?.path === "password",
    )
  );
}

export function describeUploadError(error: unknown): string {
  if (error instanceof UploadLinksExpiredError) {
    return "The upload took too long and its links expired. Please start again.";
  }
  if (error instanceof UploadNetworkError) {
    return "The connection dropped while uploading. Check your network and try again.";
  }
  if (error instanceof UploadHttpError && error.status === 403) {
    return "The upload took too long and its upload links expired. Please start again.";
  }
  if (error instanceof ApiError) {
    if (error.status === 429)
      return `Too many uploads from your network. Try again ${describeWait(retryAfterSeconds(error))}.`;
    if (error.status === 0)
      return "Can't reach Fragment right now. Check your connection and try again";
    if (error.status === 400 && rejectedPassword(error))
      return `That password can’t be used. Use ${LIMITS.minPasswordLength} to ${LIMITS.maxPasswordLength} characters.`;
    if (error.status === 400 || error.status === 413)
      return "These files can't be sent. They may be too large or too many";
  }

  if (error instanceof Error && error.name === "Error") return error.message;

  return "Something went wrong on our side. Please try again.";
}
