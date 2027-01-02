import { chunkKeys } from "../domain/chunk-key";
import { ObjectDeletionError } from "../domain/errors";
import { Transfer } from "../domain/transfer";
import {
  PENDING_TIMEOUT_SECONDS,
  rowDeletableAt,
} from "../domain/upload-policy";
import { Clock } from "../interfaces/clock";
import { Logger } from "../interfaces/logger";
import { ObjectDeleter } from "../interfaces/object-deleter";
import { TransferRepository } from "../interfaces/transfer-repository";

export interface CleanupServiceDependencies {
  readonly repository: TransferRepository;
  readonly objectDeleter: ObjectDeleter;
  readonly clock: Clock;
  readonly logger: Logger;
}

export interface CleanupSummary {
  readonly deleted: number;
  readonly failed: number;
}

const BATCH_SIZE = 50;

const RETRY_BASE_MS = 5 * 60 * 1000;
const RETRY_CAP_MS = 24 * 60 * 60 * 1000;

const ALERT_AFTER_ATTEMPTS = 5;

function retryDelayMs(attempt: number): number {
  return Math.min(RETRY_CAP_MS, RETRY_BASE_MS * 2 ** (attempt - 1));
}

export class CleanupService {
  private readonly repository: TransferRepository;
  private readonly objectDeleter: ObjectDeleter;
  private readonly clock: Clock;
  private readonly logger: Logger;

  constructor(deps: CleanupServiceDependencies) {
    this.repository = deps.repository;
    this.objectDeleter = deps.objectDeleter;
    this.clock = deps.clock;
    this.logger = deps.logger;
  }

  async runOnce(
    shouldStop: () => boolean = () => false,
  ): Promise<CleanupSummary> {
    let deleted = 0;
    let failed = 0;

    const staleCutoff = new Date(
      this.clock.now().getTime() - PENDING_TIMEOUT_SECONDS * 1000,
    );

    const condemned = await this.repository.expireStalePending(staleCutoff);

    if (condemned > 0) {
      this.logger.info("Condemned stale pending transfers", {
        count: condemned,
      });
    }

    while (!shouldStop()) {
      const batch = await this.repository.findExpired(
        this.clock.now(),
        BATCH_SIZE,
      );
      if (batch.length === 0) break;

      let settledInBatch = 0;

      for (const { transfer, cleanupAttempts } of batch) {
        if (shouldStop()) break;

        try {
          if (await this.cleanTransfer(transfer)) deleted += 1;
          settledInBatch += 1;
        } catch (error) {
          failed += 1;
          await this.recordFailure(transfer, cleanupAttempts + 1, error);
        }
      }

      if (settledInBatch === 0) break;

      if (batch.length < BATCH_SIZE) break;
    }

    const summary = {
      deleted,
      failed,
    };

    if (deleted > 0 || failed > 0) {
      this.logger.info("Cleanup run finished", summary);
    } else {
      this.logger.debug("Cleanup run found nothing to do");
    }
    return summary;
  }

  private async recordFailure(
    transfer: Transfer,
    attempt: number,
    error: unknown,
  ): Promise<void> {
    const nextAttemptAt = new Date(
      this.clock.now().getTime() + retryDelayMs(attempt),
    );

    const details = {
      transferId: transfer.id,
      attempt,
      nextAttemptAt,
      err: error,
      failedKeySample:
        error instanceof ObjectDeletionError
          ? error.failedKeys.slice(0, 5)
          : undefined,
    };

    if (attempt >= ALERT_AFTER_ATTEMPTS) {
      this.logger.error("Transfer keeps failing to clean; needs attention", details);
    } else {
      this.logger.warn("Failed to clean transfer; will retry", details);
    }

    try {
      await this.repository.recordCleanupFailure(transfer.id, nextAttemptAt);
    } catch (recordError) {
      this.logger.error("Could not record cleanup failure", {
        transferId: transfer.id,
        err: recordError,
      });
    }
  }

  private async cleanTransfer(transfer: Transfer): Promise<boolean> {
    const startedAt = this.clock.now();
    const deletableAt = rowDeletableAt(transfer);

    const keys = transfer.files.flatMap((file) =>
      chunkKeys(file.r2Prefix, file.chunkCount),
    );

    if (keys.length > 0) await this.objectDeleter.deleteObjects(keys);

    if (startedAt < deletableAt) {
      await this.repository.deferCleanup(transfer.id, deletableAt);
      return false;
    }

    await this.repository.delete(transfer.id);

    this.logger.debug("Transfer cleaned", {
      transferId: transfer.id,
      objectCount: keys.length,
    });
    return true;
  }
}
