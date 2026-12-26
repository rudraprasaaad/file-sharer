import { Transfer } from "../domain/transfer";

export interface TransferRepository {
  save(transfer: Transfer): Promise<void>;

  findById(id: string): Promise<Transfer | null>;

  delete(id: string): Promise<void>;

  markActive(id: string): Promise<boolean>;

  markExpired(id: string): Promise<boolean>;

  expireStalePending(createdBefore: Date): Promise<number>;

  findExpired(now: Date, limit: number): Promise<Transfer[]>;
}
