import { Button } from "@/components/ui/button";
import { ProgressBar } from "@/components/ui/progress-bar";
import { formatBytes } from "@/lib/format-bytes";
import { formatTimeLeft } from "@/lib/format-time";
import {
  MEMORY_SAVE_WARNING_BYTES,
  savesToMemory,
} from "@/lib/download/save-target";
import type { FileState, ReceivedFile } from "../use-receive-flow";
import { useNow } from "../use-now";

interface FilesCardProps {
  files: readonly ReceivedFile[];
  fileStates: Record<string, FileState>;
  expiresAt: Date;
  onSave: (file: ReceivedFile) => void;
  onCancel: () => void;
}

function extensionOf(name: string): string {
  const dot = name.lastIndexOf(".");
  return dot > 0 ? name.slice(dot + 1, dot + 5).toUpperCase() : "FILE";
}

export function FilesCard({
  files,
  fileStates,
  expiresAt,
  onSave,
  onCancel,
}: FilesCardProps) {
  const now = useNow(60_000);
  const busy = Object.values(fileStates).some(
    (state) => state.status === "working",
  );
  const total = files.reduce((sum, file) => sum + file.metadata.size, 0);
  // Only reached in the browser (the key is in the fragment), so reading
  // browser capabilities during render can't cause a hydration mismatch.
  const memoryOnly = savesToMemory();

  return (
    <section className="animate-swap bg-surface shadow-card ring-line flex flex-col rounded-[20px] p-2 ring-1">
      <div className="flex flex-col gap-1.5 px-5 pb-3 pt-5">
        <h1 className="text-[22px] font-bold tracking-[-0.03em]">
          {files.length} {files.length === 1 ? "file" : "files"} for you
        </h1>
        <p className="text-muted text-[13px] tabular-nums">
          {formatBytes(total)} · expires in {formatTimeLeft(expiresAt, now)}
        </p>
      </div>

      <ul className="flex flex-col">
        {files.map((file) => {
          const state = fileStates[file.fileId] ?? { status: "idle" };
          const { name, size } = file.metadata;
          return (
            <li
              key={file.fileId}
              className="flex flex-col gap-2 rounded-xl p-3"
            >
              <div className="flex items-center gap-3">
                <span className="bg-placeholder text-muted flex size-10 shrink-0 items-center justify-center rounded-[9px] font-mono text-[10px] font-medium">
                  {extensionOf(name)}
                </span>
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="truncate text-sm font-medium">{name}</span>
                  <span className="text-muted text-xs tabular-nums">
                    {formatBytes(size)}
                  </span>
                </span>

                {(state.status === "idle" || state.status === "failed") && (
                  <Button
                    onClick={() => onSave(file)}
                    disabled={busy}
                    className="h-10 rounded-[10px] text-sm"
                  >
                    {state.status === "failed" ? "Retry" : "Save"}
                  </Button>
                )}
                {state.status === "working" && (
                  <Button
                    variant="outline"
                    onClick={onCancel}
                    className="h-10 rounded-[10px] text-sm"
                  >
                    Cancel
                  </Button>
                )}
                {state.status === "saved" && (
                  <span className="animate-check flex items-center gap-1.5 pr-1.5 text-[13px] font-semibold">
                    <span className="bg-accent size-5.5 flex items-center justify-center rounded-full">
                      <svg
                        viewBox="0 0 24 24"
                        aria-hidden
                        className="stroke-accent-ink size-3 fill-none"
                        strokeWidth={3}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="m5 12.5 4.5 4.5L19 7.5" />
                      </svg>
                    </span>
                    Saved
                  </span>
                )}
                {state.status === "tampered" && (
                  <span className="pr-1.5 text-[13px] font-semibold">
                    Can’t be opened
                  </span>
                )}
              </div>

              {state.status === "working" && (
                <div className="pl-13 flex flex-col gap-1.5">
                  <ProgressBar
                    value={state.chunksDone / state.chunkCount}
                    label={`Decrypting ${name}`}
                  />
                  <span className="text-muted font-mono text-[11px]">
                    decrypting chunk{" "}
                    {Math.min(state.chunksDone + 1, state.chunkCount)} of{" "}
                    {state.chunkCount}
                  </span>
                </div>
              )}
              {state.status === "failed" && (
                <p role="alert" className="text-muted pl-13 text-xs">
                  {state.message}
                </p>
              )}
              {state.status === "idle" &&
                memoryOnly &&
                size > MEMORY_SAVE_WARNING_BYTES && (
                  <p className="text-muted pl-13 text-xs leading-relaxed">
                    Large file: this browser keeps it in memory while
                    decrypting. Chrome or Edge can save straight to disk.
                  </p>
                )}
            </li>
          );
        })}
      </ul>

      <p className="bg-canvas text-muted mx-3 mb-3 mt-1 rounded-xl px-3.5 py-3 text-[13px] leading-relaxed">
        Decrypted here in your browser, piece by piece.
      </p>
    </section>
  );
}
