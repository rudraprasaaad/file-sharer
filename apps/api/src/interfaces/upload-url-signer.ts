export interface UploadTarget {
  readonly key: string;
  readonly sizeBytes: number;
}

export interface UploadUrlSigner {
  signUploads(
    targets: readonly UploadTarget[],
    expiresInSeconds: number,
  ): Promise<string[]>;
}
