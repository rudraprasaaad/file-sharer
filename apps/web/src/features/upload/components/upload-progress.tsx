import { Button } from "@/components/ui/button";
import { useLayoutEffect, useRef } from "react";

interface UploadProgressProps {
  progress: number;
  onCancel: () => void;
}

export function UploadProgress({ progress, onCancel }: UploadProgressProps) {
  const barRef = useRef<HTMLDivElement>(null);
  const percent = Math.round(progress * 100);

  useLayoutEffect(() => {
    barRef.current?.style.setProperty("transform", `scaleX(${progress})`);
  }, []);

  return (
    <div className="mt-auto flex flex-col gap-3 px-2.5 pb-2.5 pt-3">
      <div className="flex items-baseline justify-between text-sm">
        <span
          key={percent < 12 ? "encrypting" : "sending"}
          className="animate-swap font-medium"
        >
          {percent < 12 ? "Encrypting..." : "Sending encrypted chunks..."}
        </span>
        <span className="text-muted font-mono text-[13px] tabular-nums">
          {percent}%
        </span>
      </div>
      <div
        role="progressbar"
        aria-label="Upload progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        className="bg-placeholder h-1.5 overflow-hidden rounded-full"
      >
        <div
          ref={barRef}
          className="bg-accent h-full origin-left scale-x-0 rounded-full transition-transform duration-150 ease-linear"
        />
      </div>
      <div className="flex items-center justify-between gap-3">
        <span className="text-muted text-xs">Keep this tab open.</span>
        <Button variant="outline" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </div>
  );
}
