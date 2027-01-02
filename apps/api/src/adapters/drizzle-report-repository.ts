import {
  asc,
  count,
  eq,
  inArray,
  reports,
  transfers,
  type Database,
} from "@file-sharer/db";
import { ReportStorageError } from "../domain/errors";
import type { NewReport, OpenReport } from "../domain/report";
import type {
  ReportRepository,
  SaveReportOutcome,
} from "../interfaces/report-repository";

const OPEN_REPORT_COLUMNS = {
  id: reports.id,
  transferId: reports.transferId,
  reason: reports.reason,
  details: reports.details,
  createdAt: reports.createdAt,
  transferStatus: transfers.status,
  transferExpiresAt: transfers.expiresAt,
};

function databaseErrorCode(error: unknown): string {
  const cause = error instanceof Error ? (error.cause ?? error) : error;
  return typeof cause === "object" &&
    cause !== null &&
    "code" in cause &&
    typeof cause.code === "string"
    ? cause.code
    : "unknown";
}

export class DrizzleReportRepository implements ReportRepository {
  constructor(private readonly db: Database) {}

  async saveWithinLimit(
    report: NewReport,
    maxPerTransfer: number,
  ): Promise<SaveReportOutcome> {
    try {
      return await this.db.transaction(
        async (tx) => {
          const [transfer] = await tx
            .select({ id: transfers.id })
            .from(transfers)
            .where(eq(transfers.id, report.transferId))
            .for("no key update");

          if (transfer === undefined) return "unknown-transfer";

          const [stored] = await tx
            .select({ total: count() })
            .from(reports)
            .where(eq(reports.transferId, report.transferId));

          if ((stored?.total ?? 0) >= maxPerTransfer) return "limit-reached";

          await tx.insert(reports).values({
            transferId: report.transferId,
            reason: report.reason,
            details: report.details,
            createdAt: report.createdAt,
          });

          return "stored";
        },
        { isolationLevel: "read committed" },
      );
    } catch (error) {
      throw new ReportStorageError(databaseErrorCode(error));
    }
  }

  async listOpen(limit: number): Promise<OpenReport[]> {
    return this.db
      .select(OPEN_REPORT_COLUMNS)
      .from(reports)
      .innerJoin(transfers, eq(reports.transferId, transfers.id))
      .orderBy(asc(reports.createdAt), asc(reports.id))
      .limit(limit);
  }

  async listForTransfer(transferId: string): Promise<OpenReport[]> {
    return this.db
      .select(OPEN_REPORT_COLUMNS)
      .from(reports)
      .innerJoin(transfers, eq(reports.transferId, transfers.id))
      .where(eq(reports.transferId, transferId))
      .orderBy(asc(reports.createdAt), asc(reports.id));
  }

  async deleteMany(ids: readonly string[]): Promise<number> {
    if (ids.length === 0) return 0;
    const deleted = await this.db
      .delete(reports)
      .where(inArray(reports.id, [...ids]))
      .returning({ id: reports.id });
    return deleted.length;
  }
}
