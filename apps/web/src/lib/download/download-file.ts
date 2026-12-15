import {
  decryptChunk,
  DecryptionError,
  type Bytes,
  type FileMetadata,
} from "@file-sharer/shared";
import { abortError, isAbortError } from "@/lib/upload/upload-errors";
import { withRetry } from "@/lib/upload/with-retry";
import {
  ChunkDownloadError,
  FileMismatchError,
  TamperedChunkError,
} from "./download-errors";
import type { SaveTarget } from "./save-target";

const PREFETCH = 2;

export interface DownloadProgress {
  readonly chunksDone: number;
  readonly chunkCount: number;
}

export interface DownloadFileOptions {
  readonly key: CryptoKey;
  readonly metadata: FileMetadata;
  readonly urls: readonly string[];
  readonly target: SaveTarget;
  readonly signal?: AbortSignal;
  readonly onProgress?: (progress: DownloadProgress) => void;
}

function isRetryable(error: unknown): boolean {
  if (!(error instanceof ChunkDownloadError)) return false;
  return (
    error.status === 0 ||
    error.status >= 500 ||
    error.status === 408 ||
    error.status === 429
  );
}

async function fetchChunk(
  url: string,
  index: number,
  signal?: AbortSignal,
): Promise<Bytes> {
  let response: Response;
  try {
    response = await fetch(url, { signal, cache: "no-store" });
  } catch (error) {
    if (isAbortError(error)) throw error;
    throw new ChunkDownloadError(index, 0);
  }
  if (!response.ok) throw new ChunkDownloadError(index, response.status);
  return new Uint8Array(await response.arrayBuffer());
}

export async function downloadFile(
  options: DownloadFileOptions,
): Promise<void> {
  const { key, metadata, urls, target, signal, onProgress } = options;
  const { chunkCount } = metadata;

  if (urls.length !== chunkCount) {
    await target.abort();
    throw new FileMismatchError(
      `expected ${chunkCount} chunks, storage offered ${urls.length}`,
    );
  }

  const pending = new Map<number, Promise<Bytes>>();
  const startFetch = (index: number) => {
    const url = urls[index];
    if (index >= chunkCount || pending.has(index) || url === undefined) return;
    const promise = withRetry(() => fetchChunk(url, index, signal), {
      attempts: 4,
      baseDelayMs: 500,
      maxDelayMs: 8000,
      isRetryable,
      signal,
    });
    promise.catch(() => undefined);
    pending.set(index, promise);
  };

  let written = 0;
  try {
    for (let index = 0; index < chunkCount; index += 1) {
      if (signal?.aborted) throw abortError();
      for (let ahead = index; ahead <= index + PREFETCH; ahead += 1)
        startFetch(ahead);

      const sealed = await pending.get(index)!;
      pending.delete(index);

      let plaintext: Bytes;
      try {
        plaintext = await decryptChunk(
          key,
          metadata.fileUid,
          index,
          index === chunkCount - 1,
          sealed,
        );
      } catch (error) {
        if (error instanceof DecryptionError)
          throw new TamperedChunkError(index);
        throw error;
      }

      await target.write(plaintext);
      written += plaintext.length;
      onProgress?.({ chunksDone: index + 1, chunkCount });
    }

    if (written !== metadata.size) {
      throw new FileMismatchError(
        `expected ${metadata.size} bytes, got ${written}`,
      );
    }
    await target.commit();
  } catch (error) {
    await target.abort().catch(() => undefined);
    throw error;
  }
}
