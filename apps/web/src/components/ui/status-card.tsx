import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export const STATUS_CARD_CLASS =
  "flex flex-col gap-5 rounded-[20px] bg-surface p-7 ring-1 ring-line";

interface StatusCardProps {
  title: string;
  description: ReactNode;
  actions?: ReactNode;
  footnote?: ReactNode;
  role?: "alert";
}

export function StatusCard({
  title,
  description,
  actions,
  footnote,
  role,
}: StatusCardProps) {
  return (
    <section
      role={role}
      className={cn(STATUS_CARD_CLASS, "animate-swap items-center text-center")}
    >
      <svg
        aria-hidden
        viewBox="0 0 96 96"
        className="stroke-placeholder size-24 fill-none"
        strokeWidth={7}
      >
        <circle cx="48" cy="48" r="38" />
      </svg>
      <div className="max-w-95 flex flex-col gap-2">
        <h1 className="text-[22px] font-bold tracking-[-0.03em]">{title}</h1>
        <p className="text-muted text-[15px] leading-relaxed">{description}</p>
      </div>
      {actions}
      {footnote}
    </section>
  );
}
