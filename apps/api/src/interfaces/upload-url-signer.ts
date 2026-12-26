export interface UploadUrlSigner {
  signUploads(
    keys: readonly string[],
    expiresInSeconds: number,
  ): Promise<string[]>;
}
