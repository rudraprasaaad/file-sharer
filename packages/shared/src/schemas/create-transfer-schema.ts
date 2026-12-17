import { z } from "zod";
import { EXPIRY_OPTIONS, LIMITS } from "../constants/limits";
import { ENCRYPTION_OVERHEAD_PER_CHUNK } from "../constants/crypto-format";

const MAX_STORED_BYTES_PER_FILE =
  LIMITS.maxFileBytes + ENCRYPTION_OVERHEAD_PER_CHUNK * LIMITS.maxChunkPerFile;

const createTransferFileSchema = z.object({
  encryptedMetadata: z.string().min(1).max(LIMITS.maxEncryptedMetadataChars),
  sizeBytes: z.number().int().positive().max(MAX_STORED_BYTES_PER_FILE),
  chunkCount: z.number().int().min(1).max(LIMITS.maxChunkPerFile),
});

export const createTransferSchema = z
  .object({
    chunskSize: z
      .number()
      .int()
      .min(LIMITS.minChunkBytes)
      .max(LIMITS.maxChunkBytes),

    expiry: z.enum(EXPIRY_OPTIONS).default("24h"),
    password: z
      .string()
      .min(LIMITS.minPasswordLength)
      .max(LIMITS.maxPasswordLength)
      .optional(),
    files: z
      .array(createTransferFileSchema)
      .min(1)
      .max(LIMITS.maxFilesPerTransfer),
  })
  .superRefine((data, ctx) => {
    let totalPlaintextBytes = 0;

    data.files.forEach((file, index) => {
      const plaintextBytes =
        file.sizeBytes - ENCRYPTION_OVERHEAD_PER_CHUNK * file.chunkCount;

      const expectedChunks = Math.max(
        1,
        Math.ceil(plaintextBytes / data.chunskSize),
      );

      if (plaintextBytes < 0 || file.chunkCount !== expectedChunks) {
        ctx.addIssue({
          code: "custom",
          path: ["files", index, "sizeBytes"],
          message:
            "sizeBytes and chunkCount don't describe a valid encrypted file for this chunk size",
        });
        return;
      }

      if (plaintextBytes > LIMITS.maxFileBytes) {
        ctx.addIssue({
          code: "custom",
          path: ["files", index, "sizeBytes"],
          message: `Each file can be at most ${LIMITS.maxFileBytes} bytes`,
        });
      }

      totalPlaintextBytes += plaintextBytes;
    });

    if (totalPlaintextBytes > LIMITS.maxTransferBytes) {
      ctx.addIssue({
        code: "custom",
        path: ["files"],
        message: `All files together can be at most ${LIMITS.maxTransferBytes} bytes`,
      });
    }
  });

export type CreateTransferInput = z.infer<typeof createTransferSchema>;
