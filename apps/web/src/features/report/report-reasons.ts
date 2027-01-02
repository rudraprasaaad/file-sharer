import type { ReportReason } from "@file-sharer/shared";

const REASON_LABELS: Record<ReportReason, string> = {
  malware: "Malware or virus",
  phishing: "Scam or phishing",
  "child-safety": "Child abuse",
  illegal: "Illegal content",
  copyright: "Copyright",
  other: "Something else",
};

export function reasonLabel(reason: ReportReason): string {
  return REASON_LABELS[reason];
}
