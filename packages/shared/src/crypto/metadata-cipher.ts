import { z } from "zod";
import { base64UrlToBytes, bytesToBase64Url } from "./base64url";
import { DecryptionError, seal, open } from "./aead";
import { buildMetadataAad } from "./chunk-aad";
import { Bytes } from "./bytes";
import { FILE_UID_BYTES } from "../constants/crypto-format";
import {
  fileDetailsSchema,
  type FileDetails,
} from "../schemas/file-details-schema";

export interface FileMetadata extends Readonly<FileDetails> {
  readonly fileUid: Uint8Array;
}

const storedMetadataSchema = fileDetailsSchema.extend({
  fileUid: z.string(),
});

export async function encryptMetadata(
  key: CryptoKey,
  metadata: FileMetadata,
): Promise<string> {
  const json = JSON.stringify(
    storedMetadataSchema.parse({
      fileUid: bytesToBase64Url(metadata.fileUid),
      name: metadata.name,
      type: metadata.type,
      size: metadata.size,
      chunkCount: metadata.chunkCount,
    }),
  );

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
