import { cn } from "@/lib/cn";
import s from "./bento.module.css";

const CHIP = "rounded-[10px] px-3 py-2.5";
const NODE =
  "flex size-[38px] shrink-0 items-center justify-center rounded-[10px] ring-1 ring-line";

export function KeyVisual() {
  return (
    <div className="flex w-full flex-col gap-3.5 font-mono text-xs">
      <div className="flex items-center gap-2.5">
        <span className={cn(CHIP, "bg-canvas ring-line ring-1")}>
          /t/k7Qm2xVb
        </span>
        <span className="bg-line-strong relative h-0.5 flex-1">
          <span
            className={cn(s.loop, s.linear, s.travel, s.fx, "absolute inset-0")}
          >
            <span className="bg-ink -top-0.75 absolute -left-2 size-2 rounded-[3px]" />
          </span>
        </span>
        <span className={cn(NODE, "bg-canvas")}>
          <svg
            viewBox="0 0 24 24"
            className="stroke-muted size-4 fill-none"
            strokeWidth={2}
            strokeLinecap="round"
          >
            <rect x="3" y="4" width="18" height="7" rx="2" />
            <rect x="3" y="13" width="18" height="7" rx="2" />
          </svg>
        </span>
      </div>

      <div className="flex items-center gap-2.5">
        <span className={cn(CHIP, "bg-accent text-accent-ink")}>
          #nE4vR9pLq2
        </span>
        <span className="h-0.5 flex-1 bg-[repeating-linear-gradient(90deg,var(--color-line-strong)_0_4px,transparent_4px_8px)]" />
        <span className={cn(NODE, "text-muted")}>
          <svg
            viewBox="0 0 24 24"
            className="size-3.5 fill-none stroke-current"
            strokeWidth={2.4}
            strokeLinecap="round"
          >
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </span>
      </div>
    </div>
  );
}
