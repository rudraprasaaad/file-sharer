import { seal, open } from "./aead";
import { Bytes } from "./bytes";
import { buildChunkAad } from "./chunk-aad";

export function encryptChunk(
  key: CryptoKey,
  fileUid: Uint8Array,
  index: number,
  isLast: boolean,
  plaintext: Bytes,
): Promise<Bytes> {
  return seal(key, plaintext, buildChunkAad(fileUid, index, isLast));
}

export function decryptChunk(
  key: CryptoKey,
  fileUid: Uint8Array,
  index: number,
  isLast: boolean,
  sealed: Bytes,
): Promise<Bytes> {
  return open(key, sealed, buildChunkAad(fileUid, index, isLast));
}
