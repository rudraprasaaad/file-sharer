const MAX_NAME_LENGTH = 200;
const MAX_EXTENSION_LENGTH = 20;

const graphemes =
  typeof Intl.Segmenter === "function"
    ? new Intl.Segmenter(undefined, { granularity: "grapheme" })
    : null;

function splitCharacters(text: string): string[] {
  return graphemes
    ? Array.from(graphemes.segment(text), ({ segment }) => segment)
    : Array.from(text);
}

function truncate(text: string, maxLength: number): string {
  let end = 0;
  for (const character of splitCharacters(text)) {
    if (end + character.length > maxLength) break;
    end += character.length;
  }
  return text.slice(0, end).replace(/[.\s]+$/, "");
}

function extensionOf(name: string): string {
  const dot = name.lastIndexOf(".");
  const extension = dot > 0 ? name.slice(dot) : "";
  return extension.length <= MAX_EXTENSION_LENGTH ? extension : "";
}

function shorten(name: string): string {
  if (name.length <= MAX_NAME_LENGTH) return name;
  const extension = extensionOf(name);
  const base = name.slice(0, name.length - extension.length);
  const shortBase = truncate(base, MAX_NAME_LENGTH - extension.length);
  return `${shortBase || "download"}${extension}`;
}

export function safeFileName(name: string): string {
  const cleaned = name
    .replace(/[\\/:*?"<>|\u0000-\u001f\u007f]/g, "_")
    .replace(/^[.\s]+|[.\s]+$/g, "");
  return shorten(cleaned) || "download";
}
