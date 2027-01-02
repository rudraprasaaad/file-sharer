import {
  Bytes,
  encryptChunk,
  encryptMetadata,
  ExpiryOption,
  exportKeyToFragment,
  generateFileUid,
  genereateTransferKey,
} from "@file-sharer/shared";
import { chunkRange, planFile } from "./plan-file";
import { completeTransfer, createTransfer } from "../api/api-client";
import { runWithConcurrency } from "./run-with-concurrency";
import { putChunk } from "./put-chunk";
import {
  isRetryableApiError,
  isRetryableUploadError,
  UploadHttpError,
  UploadLinksExpiredError,
  UploadNetworkError,
} from "./upload-errors";
import { buildShareLink } from "./build-share-link";
import { withRetry } from "./with-retry";

const CHUNK_UPLOAD_CONCURRENCY = 3;
const CHUNK_UPLOAD_ATTEMPTS = 4;

export interface UploadProgress {
  readonly uploadedBytes: number;
  readonly totalBytes: number;
}

export interface UploadOptions {
  readonly files: readonly File[];
  readonly chunkSize: number;
  readonly expiry: ExpiryOption;
  readonly password?: string;
  readonly onProgress?: (progress: UploadProgress) => void;
  readonly signal?: AbortSignal;
}

export interface UploadedTransfer {
  readonly transferId: string;
  readonly key: CryptoKey;
}

export interface CompleteUploadOptions {
  readonly signal?: AbortSignal;
  readonly origin?: string;
}

export interface UploadResult {
  readonly transferId: string;
  readonly expiresAt: Date;
  readonly sharedLink: string;
}

interface PreparedFile {
  readonly file: File;
  readonly fileUid: Uint8Array;
  readonly chunkCount: number;
  readonly storedSize: number;
}

interface ChunkTask {
  readonly source: PreparedFile;
  readonly chunkIndex: number;
  readonly url: string;
}

function assertEncryptionAvailable(): void {
  if (typeof globalThis.crypto === "undefined" || !globalThis.crypto.subtle) {
    throw new Error("Encryption needs a secure page (HTTPS)");
  }
}

async function readAndSealChunk(
  key: CryptoKey,
  task: ChunkTask,
  chunkSize: number,
): Promise<Bytes> {
  const { file, fileUid, chunkCount } = task.source;
  const { start, end } = chunkRange(task.chunkIndex, chunkSize, file.size);

  const plaintext = new Uint8Array(await file.slice(start, end).arrayBuffer());

  if (plaintext.length !== end - start) {
    throw new Error(`"${file.name}" changed while uploading. Please try again`);
  }

  const isLast = task.chunkIndex === chunkCount - 1;
  return encryptChunk(key, fileUid, task.chunkIndex, isLast, plaintext);
}

export async function uploadFiles(
  options: UploadOptions,
): Promise<UploadedTransfer> {
  const { files, chunkSize, expiry, password, onProgress, signal } = options;

  assertEncryptionAvailable();
  if (files.length === 0) throw new Error("Choose at least one file");

  const key = await genereateTransferKey();

  const prepared: PreparedFile[] = files.map((file) => ({
    file,
    fileUid: generateFileUid(),
    ...planFile(file.size, chunkSize),
  }));

  const encryptedMetadata = await Promise.all(
    prepared.map((p) =>
      encryptMetadata(key, {
        fileUid: p.fileUid,
        name: p.file.name,
        type: p.file.type,
        size: p.file.size,
        chunkCount: p.chunkCount,
      }),
    ),
  );

  const created = await createTransfer(
    {
      chunkSize,
      expiry,
      password,
      files: prepared.map((p, i) => ({
        encryptedMetadata: encryptedMetadata[i] ?? "",
        sizeBytes: p.storedSize,
        chunkCount: p.chunkCount,
      })),
    },
    signal,
  );

  const uploadUrlsExpireAtMs = Date.now() + created.uploadUrlTtlSeconds * 1000;

  if (created.files.length !== prepared.length)
    throw new Error(
      "Server returned a different number of files than requested.",
    );

  const tasks: ChunkTask[] = prepared.flatMap((source, fileIndex) => {
    const urls = created.files[fileIndex]?.uploadUrls ?? [];
    if (urls.length !== source.chunkCount)
      throw new Error("Server returned the wrong number of upload URLs");

    return urls.map((url, chunkIndex) => ({ source, chunkIndex, url }));
  });

  const totalBytes = prepared.reduce((sum, p) => sum + p.storedSize, 0);
  const loadedPerTask = new Array<number>(tasks.length).fill(0);
  let uploadedBytes = 0;

  const setLoaded = (taskId: number, loaded: number) => {
    uploadedBytes += loaded - (loadedPerTask[taskId] ?? 0);
    loadedPerTask[taskId] = loaded;
    onProgress?.({ uploadedBytes, totalBytes });
  };

  const internal = new AbortController();
  signal?.addEventListener("abort", () => internal.abort(), {
    once: true,
  });
  if (signal?.aborted) internal.abort();

  try {
    await runWithConcurrency(
      tasks,
      CHUNK_UPLOAD_CONCURRENCY,
      async (task, taskId) => {
        const sealed = await readAndSealChunk(key, task, chunkSize);

        try {
          await withRetry(
            async () => {
              setLoaded(taskId, 0);
              await putChunk(task.url, sealed, {
                signal: internal.signal,
                onProgress: (loaded) => setLoaded(taskId, loaded),
              });
            },
            {
              attempts: CHUNK_UPLOAD_ATTEMPTS,
              baseDelayMs: 500,
              maxDelayMs: 8000,
              isRetryable: isRetryableUploadError,
              signal: internal.signal,
            },
          );
        } catch (error) {
          const linkFailure =
            error instanceof UploadNetworkError ||
            (error instanceof UploadHttpError && error.status === 403);
          if (linkFailure && Date.now() >= uploadUrlsExpireAtMs)
            throw new UploadLinksExpiredError();
          throw error;
        }
        setLoaded(taskId, sealed.length);
      },
    );
  } catch (error) {
    internal.abort();
    throw error;
  }

  return { transferId: created.transferId, key };
}

export async function completeUpload(
  { transferId, key }: UploadedTransfer,
  options: CompleteUploadOptions = {},
): Promise<UploadResult> {
  const { signal } = options;
  const [completed, keyFragment] = await Promise.all([
    withRetry(() => completeTransfer(transferId, signal), {
      attempts: CHUNK_UPLOAD_ATTEMPTS,
      baseDelayMs: 500,
      maxDelayMs: 8000,
      isRetryable: isRetryableApiError,
      signal,
    }),
    exportKeyToFragment(key),
  ]);
  const origin = options.origin ?? window.location.origin;

  return {
    transferId: completed.transferId,
    expiresAt: completed.expiresAt,
    sharedLink: buildShareLink(origin, completed.transferId, keyFragment),
  };
}
