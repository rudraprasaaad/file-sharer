import {
  and,
  asc,
  eq,
  files,
  inArray,
  isNull,
  or,
  lte,
  sql,
  TransferRow,
  transfers,
  type Database,
  type FileRow,
} from "@file-sharer/db";
import {
  CleanupCandidate,
  PasswordReservation,
  TransferRepository,
} from "../interfaces/transfer-repository";
import { Transfer } from "../domain/transfer";

const STORAGE_CAP_LOCK_ID = 7_203_114_901;

export class DrizzleTransferRepository implements TransferRepository {
  constructor(private readonly db: Database) {}

  async saveWithinCap(transfer: Transfer, capBytes: number): Promise<boolean> {
    const neededBytes = transfer.files.reduce(
      (sum, file) => sum + file.sizeBytes,
      0,
    );

    return this.db.transaction(
      async (tx) => {
        await tx.execute(
          sql`select pg_advisory_xact_lock(${STORAGE_CAP_LOCK_ID}::bigint)`,
        );

        const [usage] = await tx
          .select({
            bytes: sql`coalesce(sum(${files.sizeBytes}), 0)`.mapWith(Number),
          })
          .from(files);

        if ((usage?.bytes ?? 0) + neededBytes > capBytes) return false;

        await tx.insert(transfers).values({
          id: transfer.id,
          status: transfer.status,
          passwordHash: transfer.passwordHash,
          chunkSize: transfer.chunkSize,
          createdAt: transfer.createdAt,
          expiresAt: transfer.expiresAt,
        });

        await tx.insert(files).values(
          transfer.files.map((file) => ({
            id: file.id,
            transferId: transfer.id,
            r2Prefix: file.r2Prefix,
            chunkCount: file.chunkCount,
            encryptedMetadata: file.encryptedMetadata,
            sizeBytes: file.sizeBytes,
          })),
        );

        return true;
      },
      { isolationLevel: "read committed" },
    );
  }

  async findById(id: string): Promise<Transfer | null> {
    const [row] = await this.db
      .select()
      .from(transfers)
      .where(eq(transfers.id, id))
      .limit(1);

    if (row === undefined) return null;

    const fileRows = await this.db
      .select()
      .from(files)
      .where(eq(files.transferId, id));

    return toTransfer(row, fileRows);
  }

  async markActive(id: string): Promise<boolean> {
    const updated = await this.db
      .update(transfers)
      .set({
        status: "active",
      })
      .where(and(eq(transfers.id, id), eq(transfers.status, "pending")))
      .returning({
        id: transfers.id,
      });

    return updated.length > 0;
  }

  async markExpired(id: string): Promise<boolean> {
    const updated = await this.db
      .update(transfers)
      .set({
        status: "expired",
      })
      .where(and(eq(transfers.id, id), eq(transfers.status, "pending")))
      .returning({
        id: transfers.id,
      });

    return updated.length > 0;
  }

  async condemn(id: string): Promise<boolean> {
    const updated = await this.db
      .update(transfers)
      .set({
        status: "expired",
      })
      .where(
        and(
          eq(transfers.id, id),
          inArray(transfers.status, ["pending", "active"]),
        ),
      )
      .returning({
        id: transfers.id,
      });

    return updated.length > 0;
  }

  async expireStalePending(createdBefore: Date): Promise<number> {
    const updated = await this.db
      .update(transfers)
      .set({
        status: "expired",
      })
      .where(
        and(
          eq(transfers.status, "pending"),
          lte(transfers.createdAt, createdBefore),
        ),
      )
      .returning({
        id: transfers.id,
      });

    return updated.length;
  }

  async findExpired(now: Date, limit: number): Promise<CleanupCandidate[]> {
    const transferRows = await this.db
      .select()
      .from(transfers)
      .where(
        and(
          or(lte(transfers.expiresAt, now), eq(transfers.status, "expired")),
          or(isNull(transfers.nextCleanupAt), lte(transfers.nextCleanupAt, now)),
        ),
      )
      .orderBy(asc(transfers.expiresAt))
      .limit(limit);

    if (transferRows.length === 0) return [];

    const fileRows = await this.db
      .select()
      .from(files)
      .where(
        inArray(
          files.transferId,
          transferRows.map((row) => row.id),
        ),
      );

    const filesByTransfer = new Map<string, FileRow[]>();
    for (const fileRow of fileRows) {
      const list = filesByTransfer.get(fileRow.transferId);
      if (list) list.push(fileRow);
      else filesByTransfer.set(fileRow.transferId, [fileRow]);
    }

    return transferRows.map((row) => ({
      transfer: toTransfer(row, filesByTransfer.get(row.id) ?? []),
      cleanupAttempts: row.cleanupAttempts,
    }));
  }

  async recordCleanupFailure(id: string, nextAttemptAt: Date): Promise<void> {
    await this.db
      .update(transfers)
      .set({
        cleanupAttempts: sql`${transfers.cleanupAttempts} + 1`,
        nextCleanupAt: nextAttemptAt,
      })
      .where(eq(transfers.id, id));
  }

  async deferCleanup(id: string, nextAttemptAt: Date): Promise<void> {
    await this.db
      .update(transfers)
      .set({ nextCleanupAt: nextAttemptAt })
      .where(eq(transfers.id, id));
  }

  async reservePasswordAttempt({
    id,
    now,
    maxAttempts,
    lockUntil,
  }: {
    id: string;
    now: Date;
    maxAttempts: number;
    lockUntil: Date;
  }): Promise<PasswordReservation> {
    const reachesLimit = sql`${transfers.passwordAttempts} + 1 >= ${maxAttempts}::int`;

    const updated = await this.db
      .update(transfers)
      .set({
        passwordAttempts: sql`CASE WHEN ${reachesLimit} THEN 0 ELSE ${transfers.passwordAttempts} + 1 END`,
        passwordLockedUntil: sql`CASE WHEN ${reachesLimit} THEN ${lockUntil}::timestamptz ELSE ${transfers.passwordLockedUntil} END`,
      })
      .where(
        and(
          eq(transfers.id, id),
          or(
            isNull(transfers.passwordLockedUntil),
            lte(transfers.passwordLockedUntil, now),
          ),
        ),
      )
      .returning({ id: transfers.id });

    if (updated.length > 0) return { ok: true };

    const [row] = await this.db
      .select({ lockedUntil: transfers.passwordLockedUntil })
      .from(transfers)
      .where(eq(transfers.id, id));

    return { ok: false, lockedUntil: row?.lockedUntil ?? now };
  }

  async resetPasswordAttempts(id: string): Promise<void> {
    await this.db
      .update(transfers)
      .set({ passwordAttempts: 0, passwordLockedUntil: null })
      .where(eq(transfers.id, id));
  }

  async delete(id: string): Promise<void> {
    await this.db.delete(transfers).where(eq(transfers.id, id));
  }
}

function toTransfer(row: TransferRow, fileRows: FileRow[]): Transfer {
  return {
    id: row.id,
    status: row.status,
    passwordHash: row.passwordHash,
    chunkSize: row.chunkSize,
    createdAt: row.createdAt,
    expiresAt: row.expiresAt,
    files: fileRows.map((file) => ({
      id: file.id,
      r2Prefix: file.r2Prefix,
      chunkCount: file.chunkCount,
      encryptedMetadata: file.encryptedMetadata,
      sizeBytes: file.sizeBytes,
    })),
  };
}
