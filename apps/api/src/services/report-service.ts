import {
  MAX_REPORTS_PER_TRANSFER,
  type CreateReportInput,
} from "@file-sharer/shared";
import type { Clock } from "../interfaces/clock";
import type { Logger } from "../interfaces/logger";
import type { ReportRepository } from "../interfaces/report-repository";

export interface ReportServiceDependencies {
  readonly repository: ReportRepository;
  readonly clock: Clock;
  readonly logger: Logger;
}

export class ReportService {
  private readonly repository: ReportRepository;
  private readonly clock: Clock;
  private readonly logger: Logger;

  constructor(deps: ReportServiceDependencies) {
    this.repository = deps.repository;
    this.clock = deps.clock;
    this.logger = deps.logger;
  }

  async create(input: CreateReportInput): Promise<void> {
    const outcome = await this.repository.saveWithinLimit(
      {
        transferId: input.transferId,
        reason: input.reason,
        details: input.details ? input.details : null,
        createdAt: this.clock.now(),
      },
      MAX_REPORTS_PER_TRANSFER,
    );

    this.logger.warn("Abuse report received", {
      transferId: input.transferId,
      reason: input.reason,
      outcome,
    });
  }
}
