import { LIMITS } from "@file-sharer/shared";

export interface SizedFile {
  readonly name: string;
  readonly size: number;
}

export type RefusalReason = "too-large" | "too-many";

export interface RefusedFile {
  readonly name: string;
  readonly reason: RefusalReason;
}

export function acceptFiles<T extends SizedFile>(
  current: readonly T[],
  incoming: readonly T[],
): { accepted: T[]; refused: RefusedFile[] } {
  const accepted: T[] = [];
  const refused: RefusedFile[] = [];
  let room = LIMITS.maxFilesPerTransfer - current.length;

  for (const file of incoming) {
    if (file.size > LIMITS.maxFileBytes) {
      refused.push({ name: file.name, reason: "too-large" });
    } else if (room <= 0) {
      refused.push({ name: file.name, reason: "too-many" });
    } else {
      accepted.push(file);
      room -= 1;
    }
  }

  return { accepted, refused };
}

export function totalBytes(files: readonly SizedFile[]): number {
  return files.reduce((sum, file) => sum + file.size, 0);
}

export function isOverTransferLimit(files: readonly SizedFile[]): boolean {
  return totalBytes(files) > LIMITS.maxTransferBytes;
}
