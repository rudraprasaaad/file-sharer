import { LIMITS } from "@file-sharer/shared";
import { formatBytes } from "@/lib/format-bytes";
import type { RefusedFile } from "../check-limits";

export function RefusedNotice({
  refused,
}: {
  refused: readonly RefusedFile[];
}) {
  if (refused.length === 0) return null;

  const tooLarge = refused.filter((file) => file.reason === "too-large");
  const tooMany = refused.length - tooLarge.length;
  const [first] = tooLarge;

  return (
    <div
      role="status"
      className="text-muted wrap-break-word flex flex-col gap-0.5 px-2.5 pt-2 text-xs leading-relaxed"
    >
      {tooLarge.length > 0 && (
        <p>
          {tooLarge.length === 1 && first
            ? `${first.name} is`
            : `${tooLarge.length} files are`}{" "}
          over {formatBytes(LIMITS.maxFileBytes)} and weren’t added.
        </p>
      )}
      {tooMany > 0 && (
        <p>
          {tooMany} {tooMany === 1 ? "file wasn’t" : "files weren’t"} added. A
          transfer holds up to {LIMITS.maxFilesPerTransfer} files.
        </p>
      )}
    </div>
  );
}
