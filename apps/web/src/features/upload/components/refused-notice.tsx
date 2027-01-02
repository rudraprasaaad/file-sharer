import { LIMITS } from "@file-sharer/shared";
import { formatBytes } from "@/lib/format-bytes";
import type { RefusalReason, RefusedFile } from "../check-limits";

const NAME_START = 40;
const NAME_END = 16;

const DETAIL_MESSAGES: Partial<Record<RefusalReason, string>> = {
  "name-too-long": `its name is over ${LIMITS.maxFileNameChars} characters. Rename it and add it again.`,
  "type-too-long": `its file type is over ${LIMITS.maxFileTypeChars} characters.`,
  "unreadable-size": "its size couldn’t be read.",
};

function shortName(name: string): string {
  const characters = Array.from(name);
  if (characters.length <= NAME_START + NAME_END) return name;
  return `${characters.slice(0, NAME_START).join("")}…${characters.slice(-NAME_END).join("")}`;
}

export function RefusedNotice({
  refused,
}: {
  refused: readonly RefusedFile[];
}) {
  if (refused.length === 0) return null;

  const tooLarge = refused.filter((file) => file.reason === "too-large");
  const tooMany = refused.filter((file) => file.reason === "too-many").length;
  const invalid = refused.filter(
    (file) => DETAIL_MESSAGES[file.reason] !== undefined,
  );
  const [first] = tooLarge;

  return (
    <div
      role="status"
      className="text-muted wrap-break-word flex max-h-40 flex-col gap-0.5 overflow-y-auto px-2.5 pt-2 text-xs leading-relaxed"
    >
      {tooLarge.length > 0 && (
        <p>
          {tooLarge.length === 1 && first
            ? `${first.name} is`
            : `${tooLarge.length} files are`}{" "}
          over {formatBytes(LIMITS.maxFileBytes)} and weren’t added.
        </p>
      )}
      {invalid.map((file, index) => (
        <p key={index}>
          “{shortName(file.name)}” wasn’t added: {DETAIL_MESSAGES[file.reason]}
        </p>
      ))}
      {tooMany > 0 && (
        <p>
          {tooMany} {tooMany === 1 ? "file wasn’t" : "files weren’t"} added. A
          transfer holds up to {LIMITS.maxFilesPerTransfer} files.
        </p>
      )}
    </div>
  );
}
