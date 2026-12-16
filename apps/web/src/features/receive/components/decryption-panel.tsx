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

interface CellProgress {
  done: number;
  current: number;
  failed: number;
}

function cellProgress(
  state: FileState,
  toCell: (chunk: number) => number,
  cells: number,
): CellProgress {
  switch (state.status) {
    case "saved":
      return { done: cells, current: -1, failed: -1 };
    case "working": {
      const done = toCell(state.chunksDone);
      return { done, current: done, failed: -1 };
    }
    case "tampered": {
      if (state.chunkIndex === null)
        return { done: 0, current: -1, failed: -1 };
      const failed = toCell(state.chunkIndex);
      return { done: failed, current: -1, failed };
    }
    default:
      return { done: 0, current: -1, failed: -1 };
  }
}

function statusMessage(state: FileState, chunkCount: number): string {
  switch (state.status) {
    case "working":
      return `${state.chunksDone} of ${chunkCount} chunks verified. Each one opens only if nothing in it changed.`;
    case "saved":
      return `All ${chunkCount} chunks verified and saved. Nothing in this file was changed.`;
    case "tampered":
      return state.chunkIndex !== null
        ? `Chunk ${state.chunkIndex + 1} failed its check, so decryption stopped there. Nothing was saved.`
        : "Storage reports a different file than the sender described, so it won’t be opened.";
    default:
      return "Ciphertext, still locked. Press Save and each chunk is checked against the key before it’s written.";
  }
}

type CellKind = "failed" | "done" | "current" | "locked";

function cellLabel(kind: CellKind, index: number): string {
  if (kind === "failed") return "??";
  if (kind === "done") return "✓";
  return CIPHER[(index * 7) % CIPHER.length];
}

function CipherCell({
  kind,
  index,
  compact,
}: {
  kind: CellKind;
  index: number;
  compact: boolean;
}) {
  return (
    <span
      className={cn(
        "flex items-center justify-center rounded-[5px] font-mono text-[9px] transition-colors duration-150",
        compact ? "h-4.5" : "h-7",
        kind === "failed" && "bg-surface text-ink ring-ink ring-[1.5px]",
        kind === "done" && "bg-accent text-accent-ink",
        kind === "current" &&
          "bg-accent-soft text-ink ring-accent ring-[1.5px]",
        kind === "locked" && "bg-canvas text-muted",
      )}
    >
      {compact ? "" : cellLabel(kind, index)}
    </span>
  );
}

function cellKind(index: number, progress: CellProgress): CellKind {
  if (index === progress.failed) return "failed";
  if (index < progress.done) return "done";
  if (index === progress.current) return "current";
  return "locked";
}

export function DecryptionPanel({ file, state }: DecryptionPanelProps) {
  if (!file) return null;
  const chunkCount = file.metadata.chunkCount;
  const cells = Math.min(chunkCount, MAX_CELLS);
  const compact = cells > 16;
  const toCell = (chunk: number) => Math.floor((chunk * cells) / chunkCount);
  const progress = cellProgress(state, toCell, cells);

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
        {Array.from({ length: cells }, (_, index) => (
          <CipherCell
            key={index}
            kind={cellKind(index, progress)}
            index={index}
            compact={compact}
          />
        ))}
      </div>
      <p className="text-muted text-[13px] leading-relaxed" aria-live="polite">
        {statusMessage(state, chunkCount)}
      </p>
    </section>
  );
}
