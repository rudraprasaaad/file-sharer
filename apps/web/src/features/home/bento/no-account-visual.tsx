import { cn } from "@/lib/cn";
import s from "./bento.module.css";

const STEPS = [
  { label: "Sign up", strike: s.strike1 },
  { label: "Verify email", strike: s.strike2 },
  { label: "Pick a plan", strike: s.strike3 },
  { label: "Accept cookies", strike: s.strike4 },
] as const;

export function NoAccountVisual() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2.5">
      {STEPS.map(({ label, strike }) => (
        <span
          key={label}
          className="bg-canvas text-muted px-4.5 relative rounded-full py-3 text-[15px]"
        >
          {label}
          <span
            className={cn(
              s.loop,
              strike,
              "bg-ink absolute inset-x-3.5 top-1/2 h-0.5 origin-left rounded-sm",
            )}
          />
        </span>
      ))}
      <svg
        viewBox="0 0 28 12"
        className="stroke-muted w-7 fill-none"
        strokeWidth={1.6}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M1 6h24M20 1l5 5-5 5" />
      </svg>
      <span
        className={cn(
          s.loop,
          s.pop,
          "bg-accent text-accent-ink rounded-full px-5 py-3 text-[15px] font-semibold",
        )}
      >
        Drop a file
      </span>
    </div>
  );
}
