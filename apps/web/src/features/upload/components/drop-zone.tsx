import { cn } from "@/lib/cn";
import { formatBytes } from "@/lib/format-bytes";
import { LIMITS } from "@file-sharer/shared";
import { useState, type DragEvent } from "react";

interface DropZoneProps {
  onFiles: (files: File[]) => void;
}

export function DropZone({ onFiles }: DropZoneProps) {
  const [isDragging, setIsDragging] = useState(false);

  const handleDragLeave = (event: DragEvent<HTMLLabelElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null))
      setIsDragging(false);
  };

  return (
    <label
      onDragOver={(event) => {
        event.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={handleDragLeave}
      onDrop={(event) => {
        event.preventDefault();
        setIsDragging(false);
        onFiles(Array.from(event.dataTransfer.files));
      }}
      className={cn(
        "relative flex min-h-72 flex-1 cursor-pointer flex-col items-center justify-center gap-3 rounded-xl p-7 text-center",
        "border-line-strong ease-out-strong hover:border-muted border border-dashed transition-colors duration-150",
        "has-focus-visible:outline-2 has-focus-visible:outline-offset-[3px] has-focus-visible:outline-accent",
        isDragging && "border-accent bg-accent-soft",
      )}
    >
      <input
        type="file"
        multiple
        className="sr-only"
        onChange={(event) => {
          onFiles(Array.from(event.target.files ?? []));
          event.target.value = "";
        }}
      />
      <span aria-hidden className="flex gap-1">
        <span className="-rotate-8 bg-placeholder h-9 w-7 translate-y-1 rounded-md" />
        <span className="bg-accent z-10 flex h-9 w-7 items-center justify-center rounded-md">
          <svg
            viewBox="0 0 24 24"
            className="stroke-accent-ink size-3.5 fill-none"
            strokeWidth={2.5}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M12 18V6M7 11l5-5 5 5" />
          </svg>
        </span>
        <span className="rotate-8 bg-placeholder h-9 w-7 translate-y-1 rounded-md" />
      </span>
      <span className="text-base font-medium">
        Drop files, or{" "}
        <span className="underline underline-offset-2">browse</span>
      </span>
      <span className="text-muted text-[13px]">
        Up to {LIMITS.maxFilesPerTransfer} files ·{" "}
        {formatBytes(LIMITS.maxFileBytes)} each ·{" "}
        {formatBytes(LIMITS.maxTransferBytes)} in total
      </span>
    </label>
  );
}
