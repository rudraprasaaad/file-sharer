import { Bytes } from "@file-sharer/shared";

export interface SaveTarget {
  readonly kind: "disk" | "memory";
  write(chunk: Bytes): Promise<void>;
  commit(): Promise<void>;
  abort(): Promise<void>;
}

interface SaveFilePickerWindow {
  showSaveFilePicker(options?: {
    suggestedName?: string;
  }): Promise<FileSystemFileHandle>;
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
  const writable = await handle.createWritable();
  return {
    kind: "disk",
    write: (chunk) => writable.write(chunk),
    commit: () => writable.close(),
    abort: () => writable.abort(),
  };
}

function openMemoryTarget(fileName: string): Promise<SaveTarget> {
  const parts: Bytes[] = [];
  return Promise.resolve({
    kind: "memory",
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
    abort: async () => {
      parts.length = 0;
    },
  });
}

export const MEMORY_SAVE_WARNING_BYTES = 1024 * 1024 * 1024; // 1 GiB

export function savesToMemory(): boolean {
  return !canStreamToDisk();
}
