import { z } from "zod";
import {
  MAX_REPORT_DETAILS_CHARS,
  REPORT_REASONS,
  TRANSFER_ID_LENGTH,
} from "../constants/report-contract";
import {
  findReportDetailsProblem,
  type ReportDetailsProblem,
} from "./report-details-rule";

const PROBLEM_MESSAGES: Record<ReportDetailsProblem, string> = {
  "control-characters": "Text contains characters that can't be used",
  link: "Text can't contain links",
  fragment: "Text can't contain the part of a link after #",
  key: "Text can't contain anything that looks like a key",
};

export const reportDetailsSchema = z
  .string()
  .trim()
  .max(MAX_REPORT_DETAILS_CHARS)
  .superRefine((details, ctx) => {
    const problem = findReportDetailsProblem(details);
    if (problem !== null)
      ctx.addIssue({
        code: "custom",
        message: PROBLEM_MESSAGES[problem],
        params: { problem },
      });
  });

export const createReportSchema = z.strictObject({
  transferId: z
    .string()
    .regex(
      new RegExp(`^[a-z0-9]{${TRANSFER_ID_LENGTH}}$`),
      "Not a transfer id",
    ),
  reason: z.enum(REPORT_REASONS),
  details: reportDetailsSchema.optional(),
});

export type CreateReportInput = z.infer<typeof createReportSchema>;

export const createReportResponseSchema = z.object({
  received: z.literal(true),
});
