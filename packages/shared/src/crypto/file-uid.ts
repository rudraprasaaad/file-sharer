import { FILE_UID_BYTES } from "../constants/crypto-format";

export function generateFileUid(): Uint8Array {
  return crypto.getRandomValues(new Uint8Array(FILE_UID_BYTES));
}
