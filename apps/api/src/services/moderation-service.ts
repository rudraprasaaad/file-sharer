import type { OpenReport } from "../domain/report";
import type { Transfer } from "../domain/transfer";
import type { ReportRepository } from "../interfaces/report-repository";
import type { TransferRepository } from "../interfaces/transfer-repository";

export interface ModerationServiceDependencies {
  readonly transfers: TransferRepository;
  readonly reports: ReportRepository;
}

export class ModerationService {
  private readonly transfers: TransferRepository;
  private readonly reports: ReportRepository;

  constructor(deps: ModerationServiceDependencies) {
    this.transfers = deps.transfers;
    this.reports = deps.reports;
  }

  listOpenReports(limit: number): Promise<OpenReport[]> {
    return this.reports.listOpen(limit);
  }

  listReportsFor(transferId: string): Promise<OpenReport[]> {
    return this.reports.listForTransfer(transferId);
  }

  findTransfer(transferId: string): Promise<Transfer | null> {
    return this.transfers.findById(transferId);
  }

  takeDown(transferId: string): Promise<boolean> {
    return this.transfers.condemn(transferId);
  }

  dismiss(reportIds: readonly string[]): Promise<number> {
    return this.reports.deleteMany(reportIds);
  }
}
