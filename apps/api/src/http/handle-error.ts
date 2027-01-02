import { ErrorHandler } from "hono";
import { HTTPException } from "hono/http-exception";
import {
  FileNotFoundError,
  InvalidPasswordError,
  PasswordLockedError,
  RateLimitedError,
  ResponseContractError,
  StorageFullError,
  TransferExpiredError,
  TransferNotFoundError,
  TransferStateConflictError,
  UploadIncompleteError,
  UploadRejectedError,
} from "../domain/errors";
import { Logger } from "../interfaces/logger";
import { AppEnv } from "./app-env";

export function createErrorHandler(logger: Logger): ErrorHandler<AppEnv> {
  return (error, c) => {
    const requestId = c.get("requestId");

    if (error instanceof HTTPException) {
      return error.getResponse();
    }

    if (error instanceof TransferNotFoundError) {
      return c.json({ error: "not_found", message: "Transfer not found" }, 404);
    }

    if (error instanceof TransferExpiredError) {
      return c.json({ error: "expired", message: "Transfer has expired" }, 410);
    }

    if (error instanceof UploadIncompleteError) {
      logger.warn("Upload incomplete", {
        requestId,
        fileId: error.fileId,
        problemCount: error.problems.length,
      });
      return c.json(
        {
          error: "upload_incomplete",
          message: "Some chunks are missing",
          fileId: error.fileId,
          problems: error.problems,
        },
        409,
      );
    }

    if (error instanceof UploadRejectedError) {
      logger.warn("Upload rejected", {
        requestId,
        fileId: error.fileId,
        problems: error.problems,
      });
      return c.json(
        {
          error: "upload_rejected",
          message: "Upload rejected",
        },
        422,
      );
    }

    if (error instanceof TransferStateConflictError) {
      return c.json(
        {
          error: "state_conflict",
          message: "Transfer is not in a state that allows this",
        },
        409,
      );
    }

    if (error instanceof InvalidPasswordError) {
      return c.json(
        {
          error: "invalid_password",
          message: "Password missing or incorrect",
        },
        401,
      );
    }

    if (error instanceof FileNotFoundError) {
      return c.json(
        {
          error: "file_not_found",
          message: "File not found",
        },
        404,
      );
    }

    if (error instanceof PasswordLockedError) {
      c.header("Retry-After", String(error.retryAfterSeconds));
      return c.json(
        {
          error: "password_locked",
          message: "Too many password attempts",
          retryAfterSeconds: error.retryAfterSeconds,
        },
        429,
      );
    }

    if (error instanceof RateLimitedError) {
      c.header("Retry-After", String(error.retryAfterSeconds));
      return c.json(
        {
          error: "rate_limited",
          message: "Too many requests",
          retryAfterSeconds: error.retryAfterSeconds,
        },
        429,
      );
    }

    if (error instanceof StorageFullError) {
      logger.warn("Storage cap reached", { requestId });
      return c.json(
        {
          error: "storage_full",
          message: "Storage is full",
        },
        507,
      );
    }

    if (error instanceof ResponseContractError) {
      logger.error("Response failed its contract", {
        requestId,
        route: error.route,
        issues: error.issues,
      });
      return c.json({ error: "internal", message: "Something went wrong" }, 500);
    }

    logger.error("Unhandled error", { requestId, err: error });
    return c.json({ error: "internal", message: "Something went wrong" }, 500);
  };
}
