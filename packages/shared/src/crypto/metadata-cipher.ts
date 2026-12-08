import { parse, z } from "zod";
import { base64UrlToBytes, bytesToBase64Url } from "./base64url";
import { DecryptionError, seal, open } from "./aead";
import { buildMetadataAad } from "./chunk-aad";
import { Bytes } from "./bytes";
import { FILE_UID_BYTES } from "../constants/crypto-format";

export interface FileMetadata {
  readonly fileUid: Uint8Array;
  readonly name: string;
  readonly type: string;
  readonly size: number;
  readonly chunkCount: number;
}

const storedMetadataSchema = z.object({
  fileUid: z.string(),
  name: z.string().max(255),
  type: z.string().max(255),
  size: z.number().int().nonnegative(),
  chunkCount: z.number().int().positive(),
});

export async function encryptMetadata(
  key: CryptoKey,
  metadata: FileMetadata,
): Promise<string> {
  const json = JSON.stringify({
    fileUid: bytesToBase64Url(metadata.fileUid),
    name: metadata.name,
    type: metadata.type,
    size: metadata.size,
    chunkCount: metadata.chunkCount,
  });

  const sealed = await seal(
    key,
    new TextEncoder().encode(json),
    buildMetadataAad(),
  );

  return bytesToBase64Url(sealed);
}

export async function decryptMetadata(
  key: CryptoKey,
  encoded: string,
): Promise<FileMetadata> {
  let sealed: Bytes;
  try {
    sealed = base64UrlToBytes(encoded);
  } catch {
    throw new DecryptionError();
  }

  const plainText = await open(key, sealed, buildMetadataAad());

  try {
    const parsed = storedMetadataSchema.parse(
      JSON.parse(new TextDecoder().decode(plainText)),
    );
    const fileUid = base64UrlToBytes(parsed.fileUid);
    if (fileUid.length !== FILE_UID_BYTES) throw new Error("bad fileUid");

    return {
      fileUid,
      name: parsed.name,
      type: parsed.type,
      size: parsed.size,
      chunkCount: parsed.chunkCount,
    };
  } catch {
    throw new DecryptionError("Metadat is malformed");
  }
}
