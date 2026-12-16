import { cn } from "@/lib/cn";
import type { FileState, ReceivedFile } from "../use-receive-flow";

const MAX_CELLS = 64;
const CIPHER = [
  "9f",
  "a3",
  "0c",
  "e7",
  "5b",
  "d1",
  "44",
  "b8",
  "2e",
  "f6",
  "71",
  "c9",
  "3a",
  "86",
  "de",
  "15",
];

interface DecryptionPanelProps {
  file: ReceivedFile | null;
  state: FileState;
}

export function DecryptionPanel({ file, state }: DecryptionPanelProps) {
  if (!file) return null;
  const chunkCount = file.metadata.chunkCount;
  const cells = Math.min(chunkCount, MAX_CELLS);
  const compact = cells > 16;
  const toCell = (chunk: number) => Math.floor((chunk * cells) / chunkCount);

  const done =
    state.status === "saved"
      ? cells
      : state.status === "working"
        ? toCell(state.chunksDone)
        : state.status === "tampered" && state.chunkIndex !== null
          ? toCell(state.chunkIndex)
          : 0;
  const current = state.status === "working" ? done : -1;
  const failed =
    state.status === "tampered" && state.chunkIndex !== null
      ? toCell(state.chunkIndex)
      : -1;

  const status =
    state.status === "working"
      ? `${state.chunksDone} of ${chunkCount} chunks verified. Each one opens only if nothing in it changed.`
      : state.status === "saved"
        ? `All ${chunkCount} chunks verified and saved. Nothing in this file was changed.`
        : state.status === "tampered" && state.chunkIndex !== null
          ? `Chunk ${state.chunkIndex + 1} failed its check, so decryption stopped there. Nothing was saved.`
          : state.status === "tampered"
            ? "Storage reports a different file than the sender described, so it won’t be opened."
            : "Ciphertext, still locked. Press Save and each chunk is checked against the key before it’s written.";

  return (
    <section className="animate-swap bg-surface ring-line p-5.5 flex flex-col gap-3.5 rounded-[20px] ring-1">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-[15px] font-semibold">Decryption</h2>
        <span className="text-muted truncate font-mono text-xs">
          {file.metadata.name}
        </span>
      </div>
      <div
        aria-hidden
        className={cn("grid gap-1", compact ? "grid-cols-16" : "grid-cols-8")}
      >
        {Array.from({ length: cells }, (_, index) => {
          const isFailed = index === failed;
          const isDone = !isFailed && index < done;
          const isCurrent = index === current;
          return (
            <span
              key={index}
              className={cn(
                "flex items-center justify-center rounded-[5px] font-mono text-[9px] transition-colors duration-150",
                compact ? "h-4.5" : "h-7",
                isFailed && "bg-surface text-ink ring-ink ring-[1.5px]",
                isDone && "bg-accent text-accent-ink",
                isCurrent && "bg-accent-soft text-ink ring-accent ring-[1.5px]",
                !isFailed && !isDone && !isCurrent && "bg-canvas text-muted",
              )}
            >
              {compact
                ? ""
                : isFailed
                  ? "??"
                  : isDone
                    ? "✓"
                    : CIPHER[(index * 7) % CIPHER.length]}
            </span>
          );
        })}
      </div>
      <p className="text-muted text-[13px] leading-relaxed" aria-live="polite">
        {status}
      </p>
    </section>
  );
}
