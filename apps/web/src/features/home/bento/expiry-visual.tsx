import { cn } from "@/lib/cn";
import { DocLines } from "../illustration-parts";
import s from "./bento.module.css";

const RADIUS = 44;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export function ExpiryVisual() {
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative size-28">
        <svg viewBox="0 0 112 112" className="size-28 -rotate-90">
          <circle
            cx="56"
            cy="56"
            r={RADIUS}
            className="stroke-canvas fill-none"
            strokeWidth={8}
          />
          <circle
            cx="56"
            cy="56"
            r={RADIUS}
            className={cn(s.loop, s.linear, s.ring, "stroke-accent fill-none")}
            strokeWidth={8}
            strokeLinecap="round"
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={CIRCUMFERENCE / 3}
          />
        </svg>
        <span
          className={cn(
            s.loop,
            s.fade,
            "absolute inset-0 flex items-center justify-center",
          )}
        >
          <span className="bg-surface ring-line-strong h-10.5 w-8.5 py-1.75 flex flex-col gap-1 rounded-md px-1.5 ring-1">
            <span className="bg-ink block h-1 w-3/5 shrink-0 rounded-sm" />
            <DocLines count={2} />
          </span>
        </span>
      </div>
      <span className="text-muted font-mono text-[13px]">
        deletes in <span className="text-ink">23:59:41</span>
      </span>
    </div>
  );
}
