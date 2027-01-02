import { Bytes } from "@file-sharer/shared";
import { LeftoverFileError } from "./download-errors";

export interface SaveTarget {
  readonly kind: "disk" | "memory";
  readonly fileName: string;
  write(chunk: Bytes): Promise<void>;
  commit(): Promise<void>;
  discard(): Promise<boolean>;
}

interface SaveFilePickerWindow {
  showSaveFilePicker(options?: {
    suggestedName?: string;
  }): Promise<FileSystemFileHandle>;
}

interface RemovableFileHandle extends FileSystemFileHandle {
  remove?(): Promise<void>;
}

export class SaveCancelledError extends Error {
  constructor() {
    super("Save was cancelled");
    this.name = "SaveCancelledError";
  }
}

export function safeFileName(name: string): string {
  const cleaned = name
    .replace(/[\\/:*?"<>|\u0000-\u001f\u007f]/g, "_")
    .replace(/^[.\s]+|[.\s]+$/g, "")
    .slice(0, 200);
  return cleaned || "download";
}

function canStreamToDisk(): boolean {
  try {
    return "showSaveFilePicker" in window && window.self === window.top;
  } catch {
    return false;
  }
}

export async function openSaveTarget(name: string): Promise<SaveTarget> {
  const fileName = safeFileName(name);
  return canStreamToDisk()
    ? openDiskTarget(fileName)
    : openMemoryTarget(fileName);
}

export async function saveWith(
  openedTarget: Promise<SaveTarget>,
  task: (target: SaveTarget) => Promise<void>,
): Promise<void> {
  const target = await openedTarget;
  try {
    await task(target);
    await target.commit();
  } catch (error) {
    if (await target.discard()) throw error;
    throw new LeftoverFileError(target.fileName, error);
  }
}

async function removeFile(handle: RemovableFileHandle): Promise<boolean> {
  if (typeof handle.remove !== "function") return false;
  try {
    await handle.remove();
    return true;
  } catch (error) {
    return error instanceof DOMException && error.name === "NotFoundError";
  }
}

async function openDiskTarget(fileName: string): Promise<SaveTarget> {
  let handle: FileSystemFileHandle;
  try {
    handle = await (
      window as unknown as SaveFilePickerWindow
    ).showSaveFilePicker({ suggestedName: fileName });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError")
      throw new SaveCancelledError();
    throw error;
  }
  let writable: FileSystemWritableFileStream;
  try {
    writable = await handle.createWritable();
  } catch (error) {
    if (await removeFile(handle)) throw error;
    throw new LeftoverFileError(handle.name, error);
  }

  return {
    kind: "disk",
    fileName: handle.name,
    write: (chunk) => writable.write(chunk),
    commit: () => writable.close(),
    discard: async () => {
      await writable.abort().catch(() => undefined);
      return removeFile(handle);
    },
  };
}

function openMemoryTarget(fileName: string): Promise<SaveTarget> {
  const parts: Bytes[] = [];
  return Promise.resolve({
    kind: "memory",
    fileName,
    write: async (chunk) => {
      parts.push(chunk);
    },
    commit: async () => {
      const blob = new Blob(parts, { type: "application/octet-stream" });
      parts.length = 0;
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = fileName;
      link.rel = "noopener";
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
    },
    discard: async () => {
      parts.length = 0;
      return true;
    },
  });
}
