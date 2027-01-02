import {
  ApiError,
  getDownloadUrls,
  getTransferInfo,
  openTransfer,
} from "@/lib/api/api-client";
import { describeWait, retryAfterSeconds } from "@/lib/api/retry-after";
import {
  ChunkDownloadError,
  FileMismatchError,
  LeftoverFileError,
  TamperedChunkError,
} from "@/lib/download/download-errors";
import { downloadFile } from "@/lib/download/download-file";
import {
  openSaveTarget,
  SaveCancelledError,
  saveWith,
} from "@/lib/download/save-target";
import { isAbortError } from "@/lib/upload/upload-errors";
import {
  decryptMetadata,
  ENCRYPTION_OVERHEAD_PER_CHUNK,
  FileMetadata,
  importKeyFromFragment,
} from "@file-sharer/shared";
import { useCallback, useEffect, useRef, useState } from "react";

export interface ReceivedFile {
  readonly fileId: string;
  readonly metadata: FileMetadata;
}

export type FileState =
  | { status: "idle"; leftoverName?: string }
  | {
      status: "working";
      chunksDone: number;
      chunkCount: number;
    }
  | {
      status: "saved";
    }
  | { status: "tampered"; chunkIndex: number | null; leftoverName?: string }
  | {
      status: "failed";
      message: string;
      leftoverName?: string;
    };

export type OpeningStep = "link" | "transfer" | "names";

export type ReceiveState =
  | { status: "opening"; step: OpeningStep }
  | {
      status: "password";
      wrong: boolean;
      checking: boolean;
      lockedMessage?: string;
    }
  | {
      status: "ready";
      expiresAt: Date;
      hasPassword: boolean;
      files: ReceivedFile[];
      fileStates: Record<string, FileState>;
      focusId: string | null;
      tamperedNotice: boolean;
    }
  | {
      status: "unavailable";
      leftoverName?: string;
    }
  | {
      status: "incomplete-link";
    }
  | {
      status: "error";
      message: string;
    };

class KeyMismatchError extends Error {}

function isUnavailable(error: unknown): boolean {
  return (
    error instanceof ApiError &&
    (error.status === 404 || error.status === 410)
  );
}

export function useReceiveflow(transferId: string) {
  const [state, setState] = useState<ReceiveState>({
    status: "opening",
    step: "link",
  });

  const keyRef = useRef<CryptoKey | null>(null);
  const passwordRef = useRef<string | undefined>(undefined);
  const lifetimeRef = useRef<AbortController | null>(null);
  const downloadRef = useRef<AbortController | null>(null);

  const open = useCallback(
    async (
      password: string | undefined,
      signal: AbortSignal,
      hasPassword: boolean,
    ) => {
      const key = keyRef.current;
      if (!key) return;
      const opened = await openTransfer(transferId, password, signal);

      const fileStates: Record<string, FileState> = {};
      const files = await Promise.all(
        opened.files.map(async (file) => {
          let metadata: FileMetadata;
          try {
            metadata = await decryptMetadata(key, file.encryptedMetadata);
          } catch {
            throw new KeyMismatchError();
          }
          const consistent =
            metadata.chunkCount === file.chunkCount &&
            file.sizeBytes ===
              metadata.size +
                metadata.chunkCount * ENCRYPTION_OVERHEAD_PER_CHUNK;
          fileStates[file.fileId] = consistent
            ? {
                status: "idle",
              }
            : {
                status: "tampered",
                chunkIndex: null,
              };
          return {
            fileId: file.fileId,
            metadata,
          };
        }),
      );

      if (signal.aborted) return;
      passwordRef.current = password;
      setState({
        status: "ready",
        expiresAt: opened.expiresAt,
        hasPassword,
        files,
        fileStates,
        focusId: files[0]?.fileId ?? null,
        tamperedNotice: false,
      });
    },
    [transferId],
  );

  const handleOpenError = useCallback((error: unknown) => {
    if (isAbortError(error)) return;
    if (isUnavailable(error))
      setState({
        status: "unavailable",
      });
    else if (error instanceof KeyMismatchError)
      setState({
        status: "incomplete-link",
      });
    else if (error instanceof ApiError && error.status === 429)
      setState({
        status: "error",
        message: `Too many requests. Try again ${describeWait(retryAfterSeconds(error))}.`,
      });
    else
      setState({
        status: "error",
        message:
          "Couldn't open this link. Check your connection and reload the page.",
      });
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    lifetimeRef.current = controller;

    void (async () => {
      try {
        const key = await importKeyFromFragment(window.location.hash).catch(
          () => {
            throw new KeyMismatchError();
          },
        );
        if (controller.signal.aborted) return;
        keyRef.current = key;
        setState({ status: "opening", step: "transfer" });
        const info = await getTransferInfo(transferId, controller.signal);
        if (controller.signal.aborted) return;
        if (info.passwordRequired)
          setState({
            status: "password",
            wrong: false,
            checking: false,
          });
        else {
          setState({ status: "opening", step: "names" });
          await open(undefined, controller.signal, false);
        }
      } catch (error) {
        if (controller.signal.aborted) return;
        handleOpenError(error);
      }
    })();

    return () => {
      controller.abort();
      downloadRef.current?.abort();
    };
  }, [transferId, open, handleOpenError]);

  const submitPassword = useCallback(
    async (password: string) => {
      const signal = lifetimeRef.current?.signal;
      if (!signal) return;

      setState({
        status: "password",
        wrong: false,
        checking: true,
      });
      try {
        await open(password, signal, true);
      } catch (error) {
        if (error instanceof ApiError && error.status === 401) {
          setState({
            status: "password",
            wrong: true,
            checking: false,
          });
        } else if (
          error instanceof ApiError &&
          error.status === 429 &&
          error.code === "password_locked"
        ) {
          setState({
            status: "password",
            wrong: false,
            checking: false,
            lockedMessage: `Too many attempts. Try again ${describeWait(retryAfterSeconds(error))}.`,
          });
        } else handleOpenError(error);
      }
    },
    [open, handleOpenError],
  );

  const setFileState = useCallback(
    (
      fileId: string,
      next: FileState,
      extra?: {
        tamperedNotice?: boolean;
      },
    ) => {
      setState((current) =>
        current.status === "ready"
          ? {
              ...current,
              fileStates: {
                ...current.fileStates,
                [fileId]: next,
              },
              focusId: fileId,
              tamperedNotice: extra?.tamperedNotice ?? current.tamperedNotice,
            }
          : current,
      );
    },
    [],
  );

  const save = useCallback(
    (file: ReceivedFile) => {
      const key = keyRef.current;
      if (!key || downloadRef.current) return;

      const targetPromise = openSaveTarget(file.metadata.name);
      const controller = new AbortController();
      downloadRef.current = controller;

      void (async () => {
        let urlsExpireAtMs = Infinity;
        try {
          await saveWith(targetPromise, async (target) => {
            setFileState(file.fileId, {
              status: "working",
              chunksDone: 0,
              chunkCount: file.metadata.chunkCount,
            });

            const { downloadUrls, urlTtlSeconds } = await getDownloadUrls(
              transferId,
              file.fileId,
              passwordRef.current,
              controller.signal,
            );
            urlsExpireAtMs = Date.now() + urlTtlSeconds * 1000;
            await downloadFile({
              key,
              metadata: file.metadata,
              urls: downloadUrls,
              target,
              signal: controller.signal,
              onProgress: ({ chunksDone, chunkCount }) =>
                setFileState(file.fileId, {
                  status: "working",
                  chunksDone,
                  chunkCount,
                }),
            });
          });
          setFileState(file.fileId, { status: "saved" });
        } catch (caught) {
          const leftoverName =
            caught instanceof LeftoverFileError ? caught.fileName : undefined;
          const error =
            caught instanceof LeftoverFileError ? caught.cause : caught;

          if (error instanceof SaveCancelledError || isAbortError(error)) {
            setFileState(file.fileId, { status: "idle", leftoverName });
          } else if (error instanceof TamperedChunkError) {
            setFileState(
              file.fileId,
              {
                status: "tampered",
                chunkIndex: error.chunkIndex,
                leftoverName,
              },
              { tamperedNotice: true },
            );
          } else if (error instanceof FileMismatchError) {
            setFileState(
              file.fileId,
              { status: "tampered", chunkIndex: null, leftoverName },
              { tamperedNotice: true },
            );
          } else if (isUnavailable(error)) {
            setState({ status: "unavailable", leftoverName });
          } else {
            const message =
              error instanceof ApiError && error.status === 429
                ? `Too many requests. Try again ${describeWait(retryAfterSeconds(error))}.`
                : error instanceof ChunkDownloadError && error.status === 404
                  ? "Part of this file is no longer available. Ask the sender to share it again."
                  : error instanceof ChunkDownloadError &&
                      (error.status === 0 || error.status === 403) &&
                      Date.now() >= urlsExpireAtMs
                    ? "This download link expired. Press Retry to get a fresh one."
                    : error instanceof ChunkDownloadError &&
                        error.status === 403
                      ? "The download link timed out. Press Save to try again."
                      : "The download was interrupted. Check your connection and try again.";
            setFileState(file.fileId, {
              status: "failed",
              message,
              leftoverName,
            });
          }
        } finally {
          if (downloadRef.current === controller) downloadRef.current = null;
        }
      })();
    },
    [transferId, setFileState],
  );

  const cancel = useCallback(() => downloadRef.current?.abort(), []);

  const dismissTampered = useCallback(() => {
    setState((current) =>
      current.status === "ready"
        ? {
            ...current,
            tamperedNotice: false,
          }
        : current,
    );
  }, []);

  return {
    state,
    submitPassword,
    save,
    cancel,
    dismissTampered,
  };
}
