import { UPLOAD_URL_TTL_SECONDS } from "@file-sharer/shared";
import { Transfer } from "./transfer";

const UPLOAD_URL_MARGIN_SECONDS = 15 * 60;

export const PENDING_TIMEOUT_SECONDS =
  UPLOAD_URL_TTL_SECONDS + UPLOAD_URL_MARGIN_SECONDS;

export function uploadUrlTtlSeconds(lifetimeSeconds: number): number {
  return Math.min(UPLOAD_URL_TTL_SECONDS, lifetimeSeconds);
}

export function rowDeletableAt({
  createdAt,
  expiresAt,
}: Pick<Transfer, "createdAt" | "expiresAt">): Date {
  const lifetimeSeconds = (expiresAt.getTime() - createdAt.getTime()) / 1000;

  return new Date(
    createdAt.getTime() +
      (uploadUrlTtlSeconds(lifetimeSeconds) + UPLOAD_URL_MARGIN_SECONDS) * 1000,
  );
}
