import { catchall } from "zod/mini";
import { AUTH_TAG_BYTES, IV_BYTES } from "../constants/crypto-format";
import { Bytes } from "./bytes";

export class DecryptionError extends Error {
  constructor(
    message = "Decryption failed: data is corrupted or tampered with",
  ) {
    super(message);
    this.name = "DecryptionError";
  }
}

export async function seal(
  key: CryptoKey,
  plainText: Bytes,
  aad: Bytes,
): Promise<Bytes> {
  const iv = crypto.getRandomValues(new Uint8Array(IV_BYTES));

  const encrypted = new Uint8Array(
    await crypto.subtle.encrypt(
      {
        name: "AES-GCM",
        iv,
        additionalData: aad,
        tagLength: AUTH_TAG_BYTES * 8,
      },
      key,
      plainText,
    ),
  );

  const sealed = new Uint8Array(IV_BYTES + encrypted.length);
  sealed.set(iv, 0);
  sealed.set(encrypted, IV_BYTES);
  return sealed;
}

export async function open(
  key: CryptoKey,
  sealed: Bytes,
  aad: Bytes,
): Promise<Bytes> {
  if (sealed.length < IV_BYTES + AUTH_TAG_BYTES) throw new DecryptionError();

  const iv = sealed.subarray(0, IV_BYTES);
  const body = sealed.subarray(IV_BYTES);

  try {
    return new Uint8Array(
      await crypto.subtle.decrypt(
        {
          name: "AES-GCM",
          iv,
          additionalData: aad,
          tagLength: AUTH_TAG_BYTES * 8,
        },
        key,
        body,
      ),
    );
  } catch {
    throw new DecryptionError();
  }
}
