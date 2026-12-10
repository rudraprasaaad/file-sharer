import { ENCRYPTION_OVERHEAD_PER_CHUNK } from "@file-sharer/shared";

export function planFile(plaintextSize: number, chunkSize: number) {
  const chunkCount = Math.max(1, Math.ceil(plaintextSize / chunkSize));
  const storedSize = plaintextSize + chunkCount * ENCRYPTION_OVERHEAD_PER_CHUNK;
  return {
    chunkCount,
    storedSize,
  };
}

export function chunkRange(
  index: number,
  chunkSize: number,
  plaintextSize: number,
) {
  const start = index * chunkSize;
  const end = Math.min(start + chunkSize, plaintextSize);
  return {
    start,
    end,
  };
}
