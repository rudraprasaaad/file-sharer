import type { ReportReason } from "@file-sharer/shared";
import type { TransferStatus } from "./transfer";

export interface NewReport {
  readonly transferId: string;
  readonly reason: ReportReason;
  readonly details: string | null;
  readonly createdAt: Date;
}

export interface Report extends NewReport {
  readonly id: string;
}

export interface OpenReport extends Report {
  readonly transferStatus: TransferStatus;
  readonly transferExpiresAt: Date;
}
