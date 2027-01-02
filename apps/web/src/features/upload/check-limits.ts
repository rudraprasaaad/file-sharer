import {
  findInvalidFileDetail,
  LIMITS,
  type FileDetailsField,
} from "@file-sharer/shared";
import { planFile } from "@/lib/upload/plan-file";
import { UPLOAD_CHUNK_SIZE } from "./upload-config";

export interface SizedFile {
  readonly name: string;
  readonly size: number;
}

export interface CandidateFile extends SizedFile {
  readonly type: string;
}

export type RefusalReason =
  | "too-large"
  | "too-many"
  | "name-too-long"
  | "type-too-long"
  | "unreadable-size";

export interface RefusedFile {
  readonly name: string;
  readonly reason: RefusalReason;
}

const DETAIL_REASONS: Record<FileDetailsField, RefusalReason> = {
  name: "name-too-long",
  type: "type-too-long",
  size: "unreadable-size",
  chunkCount: "unreadable-size",
};

function findInvalidDetail(file: CandidateFile): FileDetailsField | null {
  return findInvalidFileDetail({
    name: file.name,
    type: file.type,
    size: file.size,
    chunkCount: planFile(file.size, UPLOAD_CHUNK_SIZE).chunkCount,
  });
}

export function acceptFiles<T extends CandidateFile>(
  current: readonly T[],
  incoming: readonly T[],
): { accepted: T[]; refused: RefusedFile[] } {
  const accepted: T[] = [];
  const refused: RefusedFile[] = [];
  let room = LIMITS.maxFilesPerTransfer - current.length;

  for (const file of incoming) {
    const invalidDetail = findInvalidDetail(file);
    if (file.size > LIMITS.maxFileBytes) {
      refused.push({ name: file.name, reason: "too-large" });
    } else if (invalidDetail !== null) {
      refused.push({ name: file.name, reason: DETAIL_REASONS[invalidDetail] });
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
