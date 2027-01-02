const MIB = 1024 * 1024;

const MAX_FILE_BYTES = 100 * MIB;
const MAX_TRANSFER_BYTES = 250 * MIB;
const MIN_CHUNK_BYTES = 1 * MIB;

export const LIMITS = {
  maxFilesPerTransfer: 10,

  maxFileBytes: MAX_FILE_BYTES,
  maxTransferBytes: MAX_TRANSFER_BYTES,

  minChunkBytes: MIN_CHUNK_BYTES,
  maxChunkBytes: 16 * MIB,
  defaultChunkBytes: 8 * MIB,

  maxChunkPerFile: Math.ceil(MAX_FILE_BYTES / MIN_CHUNK_BYTES),

  maxFileNameChars: 255,
  maxFileTypeChars: 255,
  maxEncryptedMetadataChars: 4096,

  minPasswordLength: 6,
  maxPasswordLength: 128,
} as const;

export const EXPIRY_OPTIONS = ["1h", "24h", "7d"] as const;
export type ExpiryOption = (typeof EXPIRY_OPTIONS)[number];

export const EXPIRY_SECONDS: Record<ExpiryOption, number> = {
  "1h": 60 * 60,
  "24h": 24 * 60 * 60,
  "7d": 7 * 24 * 60 * 60,
};
