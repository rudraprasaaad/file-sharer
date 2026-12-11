import { KEY_BYTES } from "../constants/crypto-format";
import { base64UrlToBytes, bytesToBase64Url } from "./base64url";
import { Bytes } from "./bytes";

export class InvalidKeyError extends Error {
  constructor() {
    super("This link's key is missing or malformed");
    this.name = "InvalidKeyError";
  }
}

export function genereateTransferKey(): Promise<CryptoKey> {
  return crypto.subtle.generateKey(
    {
      name: "AES-GCM",
      length: KEY_BYTES * 8,
    },
    true,
    ["encrypt", "decrypt"],
  );
}

export async function importKeyFromFragment(
  fragment: string,
): Promise<CryptoKey> {
  const text = fragment.startsWith("#") ? fragment.slice(1) : fragment;

  let raw: Bytes;
  try {
    raw = base64UrlToBytes(text);
  } catch {
    throw new InvalidKeyError();
  }

  if (raw.length !== KEY_BYTES) throw new InvalidKeyError();

  return crypto.subtle.importKey(
    "raw",
    raw,
    {
      name: "AES-GCM",
    },
    false,
    ["decrypt"],
  );
}

export async function exportKeyToFragment(key: CryptoKey): Promise<string> {
  const raw = new Uint8Array(await crypto.subtle.exportKey("raw", key));
  return bytesToBase64Url(raw);
}
