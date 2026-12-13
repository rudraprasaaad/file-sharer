import { cn } from "@/lib/cn";

const LINE_WIDTHS = [
  "w-[92%]",
  "w-[78%]",
  "w-[85%]",
  "w-[60%]",
  "w-[88%]",
  "w-[70%]",
  "w-[80%]",
  "w-[64%]",
  "w-[86%]",
  "w-[50%]",
] as const;

export function DocLines({
  count,
  className = "h-0.75",
}: {
  count: number;
  className?: string;
}) {
  return LINE_WIDTHS.slice(0, count).map((width) => (
    <span
      key={width}
      className={cn(
        "bg-placeholder block shrink-0 rounded-sm",
        width,
        className,
      )}
    />
  ));
}

export function DocThumb({
  className,
  lines = 5,
}: {
  className?: string;
  lines?: number;
}) {
  return (
    <span
      className={cn(
        "bg-surface ring-line-strong gap-0.75 flex flex-col rounded-md ring-1",
        className,
      )}
    >
      <span className="bg-accent block h-1 w-3/5 shrink-0 rounded-sm" />
      <DocLines count={lines} />
    </span>
  );
}
