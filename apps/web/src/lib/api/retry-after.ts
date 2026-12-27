import { ApiError } from "./api-client";

export function retryAfterSeconds(error: ApiError): number | undefined {
  const body: unknown = error.details;
  if (typeof body !== "object" || body === null || !("retryAfterSeconds" in body)) {
    return undefined;
  }
  const value = (body as { retryAfterSeconds: unknown }).retryAfterSeconds;
  return typeof value === "number" && Number.isFinite(value) && value > 0
    ? value
    : undefined;
}

export function describeWait(seconds: number | undefined): string {
  if (seconds === undefined) return "in a few minutes";
  if (seconds < 60) return "in a minute";
  const minutes = Math.ceil(seconds / 60);
  return `in ${minutes} ${minutes === 1 ? "minute" : "minutes"}`;
}
