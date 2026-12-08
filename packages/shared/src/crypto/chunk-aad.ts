import { FILE_UID_BYTES, FORMAT_VERSION } from "../constants/crypto-format";
import { Bytes } from "./bytes";

const PURPOSE_CHUNK = 1;
const PURPOSE_METADATA = 2;

const MAX_CHUNK_INDEX = 0xffffffff;

export function buildChunkAad(
  fielUid: Uint8Array,
  index: number,
  isLast: boolean,
): Bytes {
  if (fielUid.length !== FILE_UID_BYTES)
    throw new Error(`fileUid must be ${FILE_UID_BYTES} BYTES`);

  if (!Number.isInteger(index) || index < 0 || index > MAX_CHUNK_INDEX)
    throw new Error("chunk index out of range");

  const indexOffset = 2 + FILE_UID_BYTES;
  const aad = new Uint8Array(indexOffset + 4 + 1);
  const view = new DataView(aad.buffer);

  aad[0] = FORMAT_VERSION;
  aad[1] = PURPOSE_CHUNK;
  aad.set(fielUid, 2);
  view.setUint32(indexOffset, index, false);
  aad[indexOffset + 4] = isLast ? 1 : 0;

  return aad;
}

export function buildMetadataAad(): Bytes {
  return Uint8Array.of(FORMAT_VERSION, PURPOSE_METADATA);
}
