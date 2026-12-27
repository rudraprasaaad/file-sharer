import {
  and,
  asc,
  eq,
  files,
  inArray,
  or,
  lte,
  TransferRow,
  transfers,
  type Database,
  type FileRow,
} from "@file-sharer/db";
import { TransferRepository } from "../interfaces/transfer-repository";
import { Transfer } from "../domain/transfer";

export class DrizzleTransferRepository implements TransferRepository {
  constructor(private readonly db: Database) {}

  async save(transfer: Transfer): Promise<void> {
    await this.db.transaction(async (tx) => {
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
    });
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

  async findExpired(now: Date, limit: number): Promise<Transfer[]> {
    const transferRows = await this.db
      .select()
      .from(transfers)
      .where(or(lte(transfers.expiresAt, now), eq(transfers.status, "expired")))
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

    return transferRows.map((row) =>
      toTransfer(row, filesByTransfer.get(row.id) ?? []),
    );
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
