import { Bytes, CHUNK_CONTENT_TYPE } from "@file-sharer/shared";
import {
  abortError,
  UploadHttpError,
  UploadNetworkError,
} from "./upload-errors";

export interface PutChunkOptions {
  readonly signal?: AbortSignal;
  readonly onProgress?: (loadedBytes: number) => void;
}

export function putChunk(
  url: string,
  body: Bytes,
  options: PutChunkOptions = {},
): Promise<void> {
  const { signal, onProgress } = options;

  return new Promise<void>((resolve, reject) => {
    if (signal?.aborted) {
      reject(abortError());
      return;
    }

    const xhr = new XMLHttpRequest();
    xhr.open("PUT", url);

    xhr.setRequestHeader("Content-Type", CHUNK_CONTENT_TYPE);

    const onAbort = () => xhr.abort();
    signal?.addEventListener("abort", onAbort, {
      once: true,
    });

    const cleanup = () => signal?.removeEventListener("abort", onAbort);

    xhr.upload.onprogress = (event) => onProgress?.(event.loaded);

    xhr.onload = () => {
      cleanup();
      if (xhr.status >= 200 && xhr.status < 300) resolve();
      else reject(new UploadHttpError(xhr.status));
    };

    xhr.onerror = () => {
      cleanup();
      reject(new UploadNetworkError());
    };
    xhr.onabort = () => {
      cleanup();
      reject(abortError());
    };

    xhr.send(body);
  });
}
