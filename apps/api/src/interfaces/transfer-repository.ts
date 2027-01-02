import { Transfer } from "../domain/transfer";

export type PasswordReservation =
  | { readonly ok: true }
  | { readonly ok: false; readonly lockedUntil: Date };

export interface CleanupCandidate {
  readonly transfer: Transfer;
  readonly cleanupAttempts: number;
}

export interface TransferRepository {
  saveWithinCap(transfer: Transfer, capBytes: number): Promise<boolean>;

  findById(id: string): Promise<Transfer | null>;

  delete(id: string): Promise<void>;

  markActive(id: string): Promise<boolean>;

  markExpired(id: string): Promise<boolean>;

  condemn(id: string): Promise<boolean>;

  expireStalePending(createdBefore: Date): Promise<number>;

  findExpired(now: Date, limit: number): Promise<CleanupCandidate[]>;

  recordCleanupFailure(id: string, nextAttemptAt: Date): Promise<void>;

  deferCleanup(id: string, nextAttemptAt: Date): Promise<void>;

  reservePasswordAttempt(input: {
    id: string;
    now: Date;
    maxAttempts: number;
    lockUntil: Date;
  }): Promise<PasswordReservation>;

  resetPasswordAttempts(id: string): Promise<void>;
}
