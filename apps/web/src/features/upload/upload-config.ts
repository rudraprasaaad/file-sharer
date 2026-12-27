import { LIMITS, type ExpiryOption } from "@file-sharer/shared";

export const UPLOAD_CHUNK_SIZE = LIMITS.defaultChunkBytes;

export const EXPIRY_CHOICES = [
  {
    value: "1h",
    label: "1 hour",
  },
  {
    value: "24h",
    label: "1 day",
  },
  {
    value: "7d",
    label: "7 days",
  },
] as const satisfies readonly { value: ExpiryOption; label: string }[];

export const DEFAULT_EXPIRY: ExpiryOption = "24h";
