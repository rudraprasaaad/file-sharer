import { LIMITS } from "@file-sharer/shared";
import { cn } from "@/lib/cn";
import { formatBytes } from "@/lib/format-bytes";
import { totalBytes } from "../check-limits";

export function TransferTotal({ files }: { files: readonly File[] }) {
  const total = totalBytes(files);
  const over = total > LIMITS.maxTransferBytes;

  return (
    <p
      className={cn(
        "px-2.5 pt-2 text-xs tabular-nums",
        over ? "text-ink font-medium" : "text-muted",
      )}
    >
      {formatBytes(total)} of {formatBytes(LIMITS.maxTransferBytes)}
      {over && " · remove a file to send"}
    </p>
  );
}
