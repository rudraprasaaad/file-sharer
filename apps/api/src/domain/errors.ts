export class TransferNotFoundError extends Error {
  constructor(readonly transferId: string) {
    super(`Transfer ${transferId} not found`);
    this.name = "TransferNotFoundError";
  }
}

export class TransferExpiredError extends Error {
  constructor(readonly transferId: string) {
    super(`Transfer ${transferId} has expired`);
    this.name = "TransferExpiredError";
  }
}

export class UploadIncompleteError extends Error {
  constructor(
    readonly fileId: string,
    readonly problems: readonly string[],
  ) {
    super(`File ${fileId} is not fully uploaded: ${problems.join("; ")}`);
    this.name = "UploadIncompleteError";
  }
}

export class UploadRejectedError extends Error {
  constructor(
    readonly fileId: string,
    readonly problems: readonly string[],
  ) {
    super(`Upload for file ${fileId} was rejected: ${problems.join("; ")}`);
    this.name = "UploadRejectedError";
  }
}

export class TransferStateConflictError extends Error {
  constructor(readonly transferId: string) {
    super(`Transfer ${transferId} changed state while completing`);
    this.name = "TransferStateConflictError";
  }
}

export class InvalidPasswordError extends Error {
  constructor() {
    super("Password is missing or incorrect");
    this.name = "InvalidPasswordError";
  }
}

export class FileNotFoundError extends Error {
  constructor(readonly fileId: string) {
    super(`File ${fileId} not found in transfer`);
    this.name = "FileNotFoundError";
  }
}

export class ObjectDeletionError extends Error {
  constructor(readonly failedKeys: readonly string[]) {
    super(`Failed to delete ${failedKeys.length} object(s)`);
    this.name = "ObjectDeletionError";
  }
}

export class PasswordLockedError extends Error {
  constructor(readonly retryAfterSeconds: number) {
    super(`Too many password attempts; retry in ${retryAfterSeconds}s`);
    this.name = "PasswordLockedError";
  }
}

export class StorageFullError extends Error {
  constructor() {
    super("Storage cap reached");
    this.name = "StorageFullError";
  }
}

export class ReportStorageError extends Error {
  constructor(readonly code: string) {
    super(`Could not store a report (database error ${code})`);
    this.name = "ReportStorageError";
  }
}

export class RateLimitedError extends Error {
  constructor(readonly retryAfterSeconds: number) {
    super(`Rate limited; retry in ${retryAfterSeconds}s`);
    this.name = "RateLimitedError";
  }
}

export class ResponseContractError extends Error {
  constructor(
    readonly route: string,
    readonly issues: readonly unknown[],
  ) {
    super(`Response for ${route} does not match its schema`);
    this.name = "ResponseContractError";
  }
}
