const INVISIBLE_CHARACTERS = /\p{Cf}/gu;
const CONTROL_CHARACTERS = /[^\P{Cc}\t\n\r]/u;

const LINK_PATTERNS: readonly RegExp[] = [
  /[a-z][a-z0-9+.-]*:\/\//i,
  /\bwww\./i,
  /[a-z0-9-]+\.[a-z]{2,}(?::\d+)?(?:\/|\?\S)/i,
  /\b(?:\d{1,3}\.){3}\d{1,3}\b/,
  /\blocalhost\b/i,
  /[a-z0-9-]+\.(?:com|net|org|io|dev|co|me|link|info|xyz|site|online)\b/i,
  /\/t\/[a-z0-9]/i,
];

const FRAGMENT = /(?:#|%23)\S/i;

const KEY_CHARACTERS = /[A-Za-z0-9_-]{16,}/g;
const ALWAYS_KEY_LENGTH = 32;

function looksLikeKey(run: string): boolean {
  if (run.length >= ALWAYS_KEY_LENGTH) return true;
  return /[a-z]/.test(run) && /[A-Z]/.test(run) && /[0-9]/.test(run);
}

export type ReportDetailsProblem =
  "control-characters" | "link" | "fragment" | "key";

export function findReportDetailsProblem(
  details: string,
): ReportDetailsProblem | null {
  if (CONTROL_CHARACTERS.test(details)) return "control-characters";

  const text = details.normalize("NFKC").replace(INVISIBLE_CHARACTERS, "");

  if (FRAGMENT.test(text)) return "fragment";
  if (LINK_PATTERNS.some((pattern) => pattern.test(text))) return "link";
  if ((text.match(KEY_CHARACTERS) ?? []).some(looksLikeKey)) return "key";

  return null;
}
