import { Button } from "@/components/ui/button";
import { formatBytes } from "@/lib/format-bytes";
import { UploadResult } from "@/lib/upload/upload-transfer";
import { useEffect, useRef, useState } from "react";

interface ShareResultProps {
  result: UploadResult;
  files: readonly File[];
  onSendMore: () => void;
}

const COPIED_RESET_MS = 1600;

const expiryFormat = new Intl.DateTimeFormat(undefined, {
  dateStyle: "medium",
  timeStyle: "short",
});

function splitLink(link: string): { path: string; key: string } {
  const hash = link.indexOf("#");
  return hash === -1
    ? { path: link, key: "" }
    : { path: link.slice(0, hash), key: link.slice(hash) };
}

export function ShareResult({ result, files, onSendMore }: ShareResultProps) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timerRef.current), []);

  const { path, key } = splitLink(result.sharedLink);
  const totalBytes = files.reduce((sum, file) => sum + file.size, 0);

  const canShare =
    typeof navigator !== "undefined" && typeof navigator.share == "function";

  const expires = expiryFormat.format(result.expiresAt);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(result.sharedLink);
      setCopied(true);
      clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setCopied(false), COPIED_RESET_MS);
    } catch {}
  };

  const share = async () => {
    try {
      await navigator.share({
        url: result.sharedLink,
      });
    } catch {}
  };

  return (
    <div className="flex flex-1 flex-col gap-3.5 px-3 pb-3 pt-4">
      <div className="flex items-center gap-2.5">
        <span className="animate-check bg-accent flex size-7 items-center justify-center rounded-full">
          <svg
            viewBox="0 0 24 24"
            aria-hidden
            className="stroke-accent-ink size-4 fill-none"
            strokeWidth={3}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m5 12.5 4.5 4.5L19 7.5" />
          </svg>
        </span>
        <h2 className="text-lg font-semibold tracking-tight">
          Sealed and ready
        </h2>
      </div>

      <div className="bg-canvas flex items-center gap-1.5 rounded-xl py-1.5 pl-3 pr-1.5 shadow-[inset_0_0_0_1px_var(--color-line)]">
        <span
          className="min-w-0 flex-1 truncate font-mono text-[13px]"
          aria-label="Share link"
        >
          <span className="text-muted">{path}</span>
          <span className="bg-accent text-accent-ink rounded px-1">{key}</span>
        </span>
        <Button
          variant="ink"
          onClick={() => void copy()}
          className="h-10 min-w-24 rounded-lg text-sm"
        >
          <span key={copied ? "copied" : "copy"} className="animate-swap">
            {copied ? "Copied" : "Copy"}
          </span>
        </Button>
      </div>
      {canShare && (
        <Button variant="outline" onClick={() => void share()}>
          Share...
        </Button>
      )}

      <p className="text-muted text-[13px] leading-relaxed">
        The highlighted part is the key. We never see it, so a lost link can’t
        be recovered, by anyone.
      </p>

      <div className="mt-auto flex flex-wrap items-center justify-between gap-2">
        <span className="text-muted text-xs tabular-nums">
          {files.length} {files.length === 1 ? "file" : "files"}·{" "}
          {formatBytes(totalBytes)} · expires {expires}
        </span>
        <Button variant="ghost" onClick={onSendMore}>
          Send more
        </Button>
      </div>
      <p role="status" className="sr-only">
        Your link is ready.{copied ? " Link copied." : ""}
      </p>
    </div>
  );
}
