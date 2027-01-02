import { LIMITS } from "@file-sharer/shared";
import {
  isFinalApiError,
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

export function describeCompleteError(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 429)
      return `Your files are uploaded, but there were too many requests from your network. Try again ${describeWait(retryAfterSeconds(error))}.`;
    if (error.status === 0)
      return "Your files are uploaded, but we couldn’t reach Fragment to finish. Check your connection and try again.";
    if (error.status === 409 && error.code === "upload_incomplete")
      return "Some pieces of your files didn’t arrive, so this transfer can’t be finished. Please upload them again.";
    if (error.status === 409)
      return "This transfer was closed before it could be finished. Please upload your files again.";
    if (error.status === 410)
      return "This transfer expired before it could be finished. Please upload your files again.";
    if (error.status === 422)
      return "What arrived doesn’t match the files you sent, so the transfer was rejected. Please upload them again.";
    if (isFinalApiError(error))
      return "This transfer can’t be finished. Please upload your files again.";
  }

  return "Your files are uploaded, but something went wrong while finishing. Please try again.";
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
    if (error.code === "storage_full")
      return "Fragment’s storage is full right now. Please try again later.";
    if (error.status === 400 && rejectedPassword(error))
      return `That password can’t be used. Use ${LIMITS.minPasswordLength} to ${LIMITS.maxPasswordLength} characters.`;
    if (error.status === 400 || error.status === 413)
      return "These files can't be sent. They may be too large or too many";
  }

  if (error instanceof Error && error.name === "Error") return error.message;

  return "Something went wrong on our side. Please try again.";
}
