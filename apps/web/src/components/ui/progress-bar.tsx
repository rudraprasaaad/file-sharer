"use client";

import { cn } from "@/lib/cn";
import { useLayoutEffect, useRef } from "react";

interface ProgressBarProps {
  value: number;
  label: string;
  className?: string;
}

export function ProgressBar({ value, label, className }: ProgressBarProps) {
  const barRef = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    barRef.current?.style.setProperty("transform", `scaleX(${value})`);
  }, [value]);

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(value * 100)}
      className={cn(
        "overlow-hidden bg-placeholder h-1 rounded-full",
        className,
      )}
    >
      <div
        ref={barRef}
        className="bg-accent h-full origin-left scale-x-0 rounded-full transition-transform duration-150 ease-linear"
      />
    </div>
  );
}
