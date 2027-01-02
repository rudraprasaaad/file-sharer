import { ApiError } from "@/lib/api/api-client";

export class UploadHttpError extends Error {
  constructor(readonly status: number) {
    super(`Chunk upload failed with HTTP ${status}`);
    this.name = "UploadHttpError";
  }
}

export class UploadLinksExpiredError extends Error {
  constructor() {
    super("Upload links expired");
    this.name = "UploadLinksExpiredError";
  }
}

export class UploadNetworkError extends Error {
  constructor() {
    super("Network error while uploading a chunk");
    this.name = "UploadNetworkError";
  }
}

export function abortError(): DOMException {
  return new DOMException("Upload aborted", "AbortError");
}

export function isAbortError(error: unknown): boolean {
  return error instanceof DOMException && error.name === "AbortError";
}

export function isRetryableUploadError(error: unknown): boolean {
  if (error instanceof UploadNetworkError) return true;
  if (error instanceof UploadHttpError)
    return error.status >= 500 || error.status === 408 || error.status === 429;

  return false;
}

export function isRetryableApiError(error: unknown): boolean {
  return error instanceof ApiError && (error.status === 0 || error.status >= 500);
}

export function isFinalApiError(error: unknown): boolean {
  return (
    error instanceof ApiError &&
    error.status >= 400 &&
    error.status < 500 &&
    error.status !== 408 &&
    error.status !== 429
  );
}
