import { Button } from "@/components/ui/button";
import { ProgressBar } from "@/components/ui/progress-bar";

interface UploadProgressProps {
  progress: number;
  finishing?: boolean;
  onCancel: () => void;
}

function progressLabel(percent: number, finishing: boolean): string {
  if (finishing) return "Finishing…";
  return percent < 12 ? "Locking your files…" : "Uploading…";
}

export function UploadProgress({
  progress,
  finishing = false,
  onCancel,
}: UploadProgressProps) {
  const percent = Math.round(progress * 100);
  const label = progressLabel(percent, finishing);

  return (
    <div className="mt-auto flex flex-col gap-3 px-2.5 pb-2.5 pt-3">
      <div className="flex items-baseline justify-between text-sm">
        <span key={label} className="animate-swap font-medium">
          {label}
        </span>
        <span className="text-muted font-mono text-[13px] tabular-nums">
          {percent}%
        </span>
      </div>
      <ProgressBar value={progress} label="Upload progress" className="h-1.5" />
      <div className="flex items-center justify-between gap-3">
        <span className="text-muted text-xs">Keep this tab open.</span>
        <Button variant="outline" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </div>
  );
}
