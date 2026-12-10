import { z } from "zod";

export const createTransferResponseSchema = z.object({
  tranferId: z.string().min(1),
  expiresAt: z.iso.datetime().transform((iso) => new Date(iso)),
  files: z.array(
    z.object({
      fileId: z.string().min(1),
      uploadUrls: z.array(
        z.url({
          protocol: /^https?$/,
        }),
      ),
    }),
  ),
});

export const completeTransferResponseSchema = z.object({
  transferId: z.string().min(1),
  expiresAt: z.iso.datetime().transform((iso) => new Date(iso)),
});

export type CreateTransferResponse = z.infer<
  typeof createTransferResponseSchema
>;
