import {
  CreateTransferInput,
  EXPIRY_SECONDS,
  PASSWORD_ATTEMPTS_PER_WINDOW,
  PASSWORD_LOCK_SECONDS,
} from "@file-sharer/shared";
import { Clock } from "../interfaces/clock";
import { IdGenerator } from "../interfaces/id-generator";
import { PasswordHasher } from "../interfaces/password-hasher";
import { TransferRepository } from "../interfaces/transfer-repository";
import { UploadUrlSigner } from "../interfaces/upload-url-signer";
import { Transfer, TransferFile } from "../domain/transfer";
import { chunkKey, chunkKeys, filePrefix } from "../domain/chunk-key";
import {
  FileNotFoundError,
  InvalidPasswordError,
  PasswordLockedError,
  StorageFullError,
  TransferExpiredError,
  TransferNotFoundError,
  TransferStateConflictError,
  UploadIncompleteError,
  UploadRejectedError,
} from "../domain/errors";
import { isExpired } from "../domain/is-expired";
import { ObjectInspector } from "../interfaces/object-inspector";
import { expectedChunkSizes } from "../domain/expected-chunk-sizes";
import { uploadUrlTtlSeconds } from "../domain/upload-policy";
import { DownloadUrlSigner } from "../interfaces/download-url-signer";
import { Logger } from "../interfaces/logger";

const DOWNLOAD_URL_TTL_SECONDS = 60 * 60;

export interface TransferServiceDependencies {
  readonly repository: TransferRepository;
  readonly uploadSigner: UploadUrlSigner;
  readonly downloadSigner: DownloadUrlSigner;
  readonly objectInspector: ObjectInspector;
  readonly passwordHasher: PasswordHasher;
  readonly clock: Clock;
  readonly ids: IdGenerator;
  readonly logger: Logger;
  readonly storageCapBytes: number;
}

export interface CreateTransferResult {
  readonly transferId: string;
  readonly expiresAt: Date;
  readonly uploadUrlTtlSeconds: number;
  readonly files: readonly {
    readonly fileId: string;
    readonly uploadUrls: readonly string[];
  }[];
}

export interface OpenTransferResult {
  readonly expiresAt: Date;
  readonly files: readonly {
    readonly fileId: string;
    readonly encryptedMetadata: string;
    readonly sizeBytes: number;
    readonly chunkCount: number;
  }[];
}

export interface CompleteTransferResult {
  readonly transferId: string;
  readonly expiresAt: Date;
}

const MAX_PROBLEMS_SHOWN = 10;

function summarize(problems: string[]): string[] {
  const shown = problems.slice(0, MAX_PROBLEMS_SHOWN);
  if (problems.length > shown.length) {
    shown.push(`...and ${problems.length - shown.length} more`);
  }
  return shown;
}

export class TransferService {
  private readonly repository: TransferRepository;
  private readonly uploadSigner: UploadUrlSigner;
  private readonly downloadSigner: DownloadUrlSigner;
  private readonly objectInspector: ObjectInspector;
  private readonly passwordHasher: PasswordHasher;
  private readonly clock: Clock;
  private readonly ids: IdGenerator;
  private readonly logger: Logger;
  private readonly storageCapBytes: number;

  constructor(deps: TransferServiceDependencies) {
    this.repository = deps.repository;
    this.uploadSigner = deps.uploadSigner;
    this.downloadSigner = deps.downloadSigner;
    this.objectInspector = deps.objectInspector;
    this.passwordHasher = deps.passwordHasher;
    this.clock = deps.clock;
    this.ids = deps.ids;
    this.logger = deps.logger;
    this.storageCapBytes = deps.storageCapBytes;
  }

  async create(input: CreateTransferInput): Promise<CreateTransferResult> {
    const now = this.clock.now();

    const expiresAt = new Date(
      now.getTime() + EXPIRY_SECONDS[input.expiry] * 1000,
    );

    const transferId = this.ids.transferId();

    const passwordHash =
      input.password === undefined
        ? null
        : await this.passwordHasher.hash(input.password);

    const files: TransferFile[] = input.files.map((file) => {
      const fileId = this.ids.fileId();
      return {
        id: fileId,
        r2Prefix: filePrefix(transferId, fileId),
        chunkCount: file.chunkCount,
        encryptedMetadata: file.encryptedMetadata,
        sizeBytes: file.sizeBytes,
      };
    });

    const uploadTtlSeconds = uploadUrlTtlSeconds(EXPIRY_SECONDS[input.expiry]);

    const signedFiles = await Promise.all(
      files.map(async (file) => {
        const targets = expectedChunkSizes(file, input.chunkSize).map(
          (sizeBytes, index) => ({
            key: chunkKey(file.r2Prefix, index),
            sizeBytes,
          }),
        );

        return {
          fileId: file.id,
          uploadUrls: await this.uploadSigner.signUploads(
            targets,
            uploadTtlSeconds,
          ),
        };
      }),
    );

    const saved = await this.repository.saveWithinCap(
      {
        id: transferId,
        status: "pending",
        passwordHash,
        chunkSize: input.chunkSize,
        createdAt: now,
        expiresAt,
        files,
      },
      this.storageCapBytes,
    );

    if (!saved) throw new StorageFullError();

    return {
      transferId,
      expiresAt,
      uploadUrlTtlSeconds: uploadTtlSeconds,
      files: signedFiles,
    };
  }

  async complete(transferId: string): Promise<CompleteTransferResult> {
    const transfer = await this.repository.findById(transferId);

    if (transfer === null) throw new TransferNotFoundError(transferId);

    if (
      transfer.status === "expired" ||
      isExpired(transfer, this.clock.now())
    ) {
      throw new TransferExpiredError(transferId);
    }

    if (transfer.status === "active") {
      return {
        transferId,
        expiresAt: transfer.expiresAt,
      };
    }

    const results = await Promise.allSettled(
      transfer.files.map((file) =>
        this.assertFileFullyUploaded(file, transfer.chunkSize),
      ),
    );

    const failures = results.flatMap((result) =>
      result.status === "rejected" ? [result.reason as unknown] : [],
    );

    const rejection = failures.find(
      (error): error is UploadRejectedError =>
        error instanceof UploadRejectedError,
    );

    if (rejection !== undefined) {
      await this.repository.markExpired(transferId);
      throw rejection;
    }

    if (failures.length > 0) throw failures[0];

    const activated = await this.repository.markActive(transferId);

    if (!activated) {
      const current = await this.repository.findById(transferId);
      if (current?.status === "active") {
        return {
          transferId,
          expiresAt: current.expiresAt,
        };
      }
      throw new TransferStateConflictError(transferId);
    }

    return {
      transferId,
      expiresAt: transfer.expiresAt,
    };
  }

  private async assertFileFullyUploaded(
    file: TransferFile,
    chunkSize: number,
  ): Promise<void> {
    const stored = await this.objectInspector.listSizes(file.r2Prefix);
    const expectedSizes = expectedChunkSizes(file, chunkSize);

    const missing: string[] = [];
    const invalid: string[] = [];

    expectedSizes.forEach((expectedSize, index) => {
      const actual = stored.get(chunkKey(file.r2Prefix, index));
      if (actual === undefined) {
        missing.push(`chunk ${index} is missing`);
      } else if (actual !== expectedSize) {
        invalid.push(
          `chunk ${index} has ${actual} bytes, expected ${expectedSize}`,
        );
      }
    });

    const expectedKeys = new Set(chunkKeys(file.r2Prefix, file.chunkCount));
    const unexpected = [...stored.keys()].filter(
      (key) => !expectedKeys.has(key),
    );
    if (unexpected.length > 0) {
      invalid.push(`${unexpected.length} unexpected object(s) in storage`);
    }

    if (invalid.length > 0)
      throw new UploadRejectedError(file.id, summarize(invalid));
    if (missing.length > 0)
      throw new UploadIncompleteError(file.id, summarize(missing));
  }

  async getPublicInfo(transferId: string): Promise<{
    passwordRequired: boolean;
    expiresAt: Date;
  }> {
    const transfer = await this.loadDownloadable(transferId);
    return {
      passwordRequired: transfer.passwordHash !== null,
      expiresAt: transfer.expiresAt,
    };
  }

  async openTransfer(
    transferId: string,
    password: string | undefined,
  ): Promise<OpenTransferResult> {
    const transfer = await this.loadDownloadable(transferId);
    await this.checkPassword(transfer, password);

    this.logger.info("Transfer opened", {
      transferId,
      fileCount: transfer.files.length,
    });

    return {
      expiresAt: transfer.expiresAt,
      files: transfer.files.map((file) => ({
        fileId: file.id,
        encryptedMetadata: file.encryptedMetadata,
        sizeBytes: file.sizeBytes,
        chunkCount: file.chunkCount,
      })),
    };
  }

  async getDownloadUrls(
    transferId: string,
    fileId: string,
    password: string | undefined,
  ): Promise<{
    fileId: string;
    downloadUrls: string[];
    urlTtlSeconds: number;
  }> {
    const now = this.clock.now();
    const transfer = await this.loadDownloadable(transferId, now);

    await this.checkPassword(transfer, password);

    const file = transfer.files.find((candidate) => candidate.id === fileId);
    if (file === undefined) throw new FileNotFoundError(fileId);

    const remainingSeconds = Math.floor(
      (transfer.expiresAt.getTime() - now.getTime()) / 1000,
    );

    const ttlSeconds = Math.max(
      1,
      Math.min(DOWNLOAD_URL_TTL_SECONDS, remainingSeconds),
    );

    const downloadUrls = await this.downloadSigner.signDownloads(
      chunkKeys(file.r2Prefix, file.chunkCount),
      ttlSeconds,
    );

    this.logger.info("Download URLs issued", {
      transferId,
      fileId,
      chunkCount: file.chunkCount,
      ttlSeconds,
    });

    return {
      fileId: file.id,
      downloadUrls,
      urlTtlSeconds: ttlSeconds,
    };
  }

  private async loadDownloadable(
    transferId: string,
    now: Date = this.clock.now(),
  ): Promise<Transfer> {
    const transfer = await this.repository.findById(transferId);

    if (transfer === null || transfer.status === "pending") {
      throw new TransferNotFoundError(transferId);
    }

    if (transfer.status === "expired" || isExpired(transfer, now)) {
      throw new TransferExpiredError(transferId);
    }

    return transfer;
  }

  private async checkPassword(
    transfer: Transfer,
    password: string | undefined,
  ): Promise<void> {
    if (transfer.passwordHash === null) return;
    if (!password) throw new InvalidPasswordError();

    const now = this.clock.now();
    const reservation = await this.repository.reservePasswordAttempt({
      id: transfer.id,
      now,
      maxAttempts: PASSWORD_ATTEMPTS_PER_WINDOW,
      lockUntil: new Date(now.getTime() + PASSWORD_LOCK_SECONDS * 1000),
    });

    if (!reservation.ok) {
      const seconds = Math.ceil(
        (reservation.lockedUntil.getTime() - now.getTime()) / 1000,
      );
      throw new PasswordLockedError(Math.max(1, seconds));
    }

    const valid = await this.passwordHasher.verify(
      password,
      transfer.passwordHash,
    );
    if (!valid) throw new InvalidPasswordError();

    await this.repository.resetPasswordAttempts(transfer.id);
  }
}
