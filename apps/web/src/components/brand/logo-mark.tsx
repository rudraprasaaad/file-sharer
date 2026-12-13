import { cn } from "@/lib/cn";

interface LogoMarkProps {
  className?: string;
  title?: string;
}

export function LogoMark({ className, title }: LogoMarkProps) {
  const labelled = title !== undefined;

  return (
    <svg
      viewBox="0 0 28 28"
      className={cn("size-7 shrink-0", className)}
      role={labelled ? "img" : undefined}
      aria-hidden={labelled ? undefined : true}
    >
      {labelled && <title>{title}</title>}
      <rect width="28" height="28" rx="8" className="fill-accent" />

      <path
        d="M11 6.5v15M17 6.5v8.5M6.5 11h15M6.5 17h8.5"
        className="stroke-accent-ink fill-none"
        strokeWidth={2.6}
        strokeLinecap="round"
      />
      <circle cx="19.6" cy="19.6" r="2.3" className="fill-accent-ink" />
    </svg>
  );
}
