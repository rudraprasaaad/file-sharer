import { useCallback, useEffect, useReducer, useRef, useState } from "react";
import type { ExpiryOption } from "@file-sharer/shared";
import {
  completeUpload,
  uploadFiles,
  type UploadedTransfer,
  type UploadResult,
} from "@/lib/upload/upload-transfer";
import { isAbortError, isFinalApiError } from "@/lib/upload/upload-errors";
import {
  describeCompleteError,
  describeUploadError,
} from "./describe-upload-error";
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
  | { status: "finishing"; files: File[] }
  | { status: "done"; files: File[]; result: UploadResult }
  | {
      status: "failed";
      files: File[];
      message: string;
      uploaded: UploadedTransfer | null;
    };

const NONE: readonly RefusedFile[] = [];

type Action =
  | { type: "add"; files: File[] }
  | { type: "remove"; index: number }
  | { type: "start" }
  | { type: "succeed"; result: UploadResult }
  | { type: "finish" }
  | { type: "fail"; message: string; uploaded: UploadedTransfer | null }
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
    case "finish":
      return state.status === "uploading" || state.status === "failed"
        ? { status: "finishing", files: state.files }
        : state;
    case "succeed":
      return state.status === "finishing"
        ? { status: "done", files: state.files, result: action.result }
        : state;
    case "fail":
      return state.status === "uploading" || state.status === "finishing"
        ? {
            status: "failed",
            files: state.files,
            message: action.message,
            uploaded: action.uploaded,
          }
        : state;
    case "cancelled":
      return state.status === "uploading" || state.status === "finishing"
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

  const wouldLoseWork =
    state.status === "uploading" ||
    state.status === "finishing" ||
    (state.status === "failed" && state.uploaded !== null);

  useEffect(() => {
    if (!wouldLoseWork) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [wouldLoseWork]);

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
  const reset = useCallback(() => dispatch({ type: "reset" }), []);
  const cancel = useCallback(() => controllerRef.current?.abort(), []);

  const finish = useCallback(async (uploaded: UploadedTransfer) => {
    const controller = new AbortController();
    controllerRef.current = controller;
    dispatch({ type: "finish" });

    try {
      const result = await completeUpload(uploaded, {
        signal: controller.signal,
      });
      dispatch({ type: "succeed", result });
    } catch (error) {
      if (isAbortError(error)) dispatch({ type: "cancelled" });
      else
        dispatch({
          type: "fail",
          message: describeCompleteError(error),
          uploaded: isFinalApiError(error) ? null : uploaded,
        });
    } finally {
      if (controllerRef.current === controller) controllerRef.current = null;
    }
  }, []);

  const retry = useCallback(() => {
    if (state.status !== "failed" || controllerRef.current) return;
    if (state.uploaded) void finish(state.uploaded);
    else dispatch({ type: "retry" });
  }, [state, finish]);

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

      let uploaded: UploadedTransfer;
      try {
        uploaded = await uploadFiles({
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
      } catch (error) {
        if (isAbortError(error)) dispatch({ type: "cancelled" });
        else
          dispatch({
            type: "fail",
            message: describeUploadError(error),
            uploaded: null,
          });
        return;
      } finally {
        if (controllerRef.current === controller) controllerRef.current = null;
      }
      if (!controller.signal.aborted) await finish(uploaded);
      else dispatch({ type: "cancelled" });
    },
    [state, finish],
  );

  return { state, progress, addFiles, removeFile, start, cancel, retry, reset };
}
