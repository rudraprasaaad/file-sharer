export function errorDigest(error: unknown): string | undefined {
  if (typeof error !== "object" || error === null) return undefined;
  if (!("digest" in error)) return undefined;
  return typeof error.digest === "string" && error.digest !== ""
    ? error.digest
    : undefined;
}
