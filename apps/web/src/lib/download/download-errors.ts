export class TamperedChunkError extends Error {
  constructor(readonly chunkIndex: number) {
    super(`Chunk ${chunkIndex + 1} failed its integrity check`);
    this.name = "TamperedChunkError";
  }
}

export class LeftoverFileError extends Error {
  constructor(
    readonly fileName: string,
    cause: unknown,
  ) {
    super("An empty file may have been left behind", { cause });
    this.name = "LeftoverFileError";
  }
}

export class FileMismatchError extends Error {
  constructor(detail: string) {
    super(`The stored file doesn't match what was sent: ${detail}`);
    this.name = "FileMismatchError";
  }
}

export class ChunkDownloadError extends Error {
  constructor(
    readonly chunkIndex: number,
    readonly status: number,
  ) {
    super(
      `Chunk ${chunkIndex + 1} failed to download (HTTP ${status || "network"})`,
    );
    this.name = "ChunkDownloadError";
  }
}
