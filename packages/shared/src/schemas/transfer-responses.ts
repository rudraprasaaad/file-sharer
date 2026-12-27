import { z } from "zod";

const isoDate = z.iso.datetime().transform((iso) => new Date(iso));
const httpUrl = z.url({
  protocol: /^https?$/,
});

export const createTransferResponseSchema = z.object({
  transferId: z.string().min(1),
  expiresAt: isoDate,
  uploadUrlTtlSeconds: z.number().int().positive(),
  files: z.array(
    z.object({
      fileId: z.string().min(1),
      uploadUrls: z.array(httpUrl),
    }),
  ),
});

export const completeTransferResponseSchema = z.object({
  transferId: z.string().min(1),
  expiresAt: isoDate,
});

export const publicInfoResponseSchema = z.object({
  passwordRequired: z.boolean(),
  expiresAt: isoDate,
});

export const openTransferResponseSchema = z.object({
  expiresAt: isoDate,
  files: z.array(
    z.object({
      fileId: z.string().min(1),
      encryptedMetadata: z.string().min(1),
      sizeBytes: z.number().int().nonnegative(),
      chunkCount: z.number().int().positive(),
    }),
  ),
});

export const downloadUrlsResponseSchema = z.object({
  fileId: z.string().min(1),
  downloadUrls: z.array(httpUrl),
  urlTtlSeconds: z.number().int().positive(),
});

export type CreateTransferResponse = z.infer<
  typeof createTransferResponseSchema
>;
export type PublicInfoResponse = z.infer<typeof publicInfoResponseSchema>;
export type OpenTransferResponse = z.infer<typeof openTransferResponseSchema>;
