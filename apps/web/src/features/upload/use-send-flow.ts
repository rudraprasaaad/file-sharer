import { useCallback, useEffect, useReducer, useRef, useState } from "react";
import type { ExpiryOption } from "@file-sharer/shared";
import {
  uploadTransfer,
  type UploadResult,
} from "@/lib/upload/upload-transfer";
import { isAbortError } from "@/lib/upload/upload-errors";
import { describeUploadError } from "./describe-upload-error";
import { UPLOAD_CHUNK_SIZE } from "./upload-config";
import {
  acceptFiles,
  isOverTransferLimit,
  type RefusedFile,
} from "./check-limits";

export type SendState =
  | { status: "idle"; refused: readonly RefusedFile[] }
  | { status: "ready"; files: File[]; refused: readonly RefusedFile[] }
  | { status: "uploading"; files: File[] }
  | { status: "done"; files: File[]; result: UploadResult }
  | { status: "failed"; files: File[]; message: string };

const NONE: readonly RefusedFile[] = [];

type Action =
  | { type: "add"; files: File[] }
  | { type: "remove"; index: number }
  | { type: "start" }
  | { type: "succeed"; result: UploadResult }
  | { type: "fail"; message: string }
  | { type: "cancelled" }
  | { type: "retry" }
  | { type: "reset" };

function reducer(state: SendState, action: Action): SendState {
  switch (action.type) {
    case "add": {
      if (action.files.length === 0) return state;
      if (state.status !== "idle" && state.status !== "ready") return state;

      const current = state.status === "ready" ? state.files : [];
      const { accepted, refused } = acceptFiles(current, action.files);
      const files = [...current, ...accepted];

      return files.length > 0
        ? { status: "ready", files, refused }
        : { status: "idle", refused };
    }
    case "remove": {
      if (state.status !== "ready") return state;
      const files = state.files.filter((_, i) => i !== action.index);
      return files.length > 0
        ? { status: "ready", files, refused: NONE }
        : { status: "idle", refused: NONE };
    }
    case "start":
      return state.status === "ready" && !isOverTransferLimit(state.files)
        ? { status: "uploading", files: state.files }
        : state;
    case "succeed":
      return state.status === "uploading"
        ? { status: "done", files: state.files, result: action.result }
        : state;
    case "fail":
      return state.status === "uploading"
        ? { status: "failed", files: state.files, message: action.message }
        : state;
    case "cancelled":
      return state.status === "uploading"
        ? { status: "ready", files: state.files, refused: NONE }
        : state;
    case "retry":
      return state.status === "failed"
        ? { status: "ready", files: state.files, refused: NONE }
        : state;
    case "reset":
      return { status: "idle", refused: NONE };
  }
}

export interface StartOptions {
  expiry: ExpiryOption;
  password?: string;
}

export function useSendFlow() {
  const [state, dispatch] = useReducer(reducer, {
    status: "idle",
    refused: NONE,
  });

  const [progress, setProgress] = useState(0);
  const lastPercentRef = useRef(-1);
  const controllerRef = useRef<AbortController | null>(null);

  useEffect(() => () => controllerRef.current?.abort(), []);

  useEffect(() => {
    if (state.status !== "uploading") return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [state.status]);

  const addFiles = useCallback(
    (files: File[]) =>
      dispatch({
        type: "add",
        files,
      }),
    [],
  );
  const removeFile = useCallback(
    (index: number) => dispatch({ type: "remove", index }),
    [],
  );
  const retry = useCallback(() => dispatch({ type: "retry" }), []);
  const reset = useCallback(() => dispatch({ type: "reset" }), []);
  const cancel = useCallback(() => controllerRef.current?.abort(), []);

  const start = useCallback(
    async ({ expiry, password }: StartOptions) => {
      if (state.status !== "ready" || isOverTransferLimit(state.files)) return;

      const controller = new AbortController();
      controllerRef.current = controller;
      lastPercentRef.current = -1;
      setProgress(0);
      dispatch({
        type: "start",
      });

      try {
        const result = await uploadTransfer({
          files: state.files,
          chunkSize: UPLOAD_CHUNK_SIZE,
          expiry,
          password: password ? password : undefined,
          signal: controller.signal,
          onProgress: ({ uploadedBytes, totalBytes }) => {
            const percent =
              totalBytes === 0 ? 100 : Math.floor((uploadedBytes / totalBytes) * 100);
            if (percent === lastPercentRef.current) return;
            lastPercentRef.current = percent;
            setProgress(percent / 100);
          },
        });
        dispatch({ type: "succeed", result });
      } catch (error) {
        if (isAbortError(error)) dispatch({ type: "cancelled" });
        else dispatch({ type: "fail", message: describeUploadError(error) });
      } finally {
        if (controllerRef.current === controller) controllerRef.current = null;
      }
    },
    [state],
  );

  return { state, progress, addFiles, removeFile, start, cancel, retry, reset };
}
