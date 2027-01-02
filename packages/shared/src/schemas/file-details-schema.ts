import { z } from "zod";
import { LIMITS } from "../constants/limits";

export const fileDetailsSchema = z.object({
  name: z.string().max(LIMITS.maxFileNameChars),
  type: z.string().max(LIMITS.maxFileTypeChars),
  size: z.number().int().nonnegative(),
  chunkCount: z.number().int().positive(),
});

export type FileDetails = z.infer<typeof fileDetailsSchema>;
export type FileDetailsField = keyof FileDetails;

export function findInvalidFileDetail(
  details: FileDetails,
): FileDetailsField | null {
  const result = fileDetailsSchema.safeParse(details);
  if (result.success) return null;
  return (result.error.issues[0]?.path[0] ?? "name") as FileDetailsField;
}
