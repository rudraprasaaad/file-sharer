import type { NewReport, OpenReport } from "../domain/report";

export type SaveReportOutcome = "stored" | "unknown-transfer" | "limit-reached";

export interface ReportRepository {
  saveWithinLimit(
    report: NewReport,
    maxPerTransfer: number,
  ): Promise<SaveReportOutcome>;

  listOpen(limit: number): Promise<OpenReport[]>;

  listForTransfer(transferId: string): Promise<OpenReport[]>;

  deleteMany(ids: readonly string[]): Promise<number>;
}
