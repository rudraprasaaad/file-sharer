export const TRANSFER_ID_LENGTH = 12;

export const REPORT_REASONS = [
  "malware",
  "phishing",
  "child-safety",
  "illegal",
  "copyright",
  "other",
] as const;
export type ReportReason = (typeof REPORT_REASONS)[number];

export const MAX_REPORT_DETAILS_CHARS = 500;
