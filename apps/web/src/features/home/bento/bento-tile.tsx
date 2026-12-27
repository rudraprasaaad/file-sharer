import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

interface BentoTileProps {
  title: string;
  description: string;
  detail: string;
  children: ReactNode;
  className?: string;
}

export function BentoTile({
  title,
  description,
  detail,
  children,
  className,
}: BentoTileProps) {
  return (
    <article
      className={cn(
        "bg-surface ring-line min-h-85 flex flex-col gap-6 overflow-hidden rounded-3xl p-7 ring-1",
        className,
      )}
    >
      <div
        aria-hidden
        className="flex min-h-0 flex-1 items-center justify-center"
      >
        {children}
      </div>
      <div className="flex flex-col gap-1.5">
        <h3 className="text-lg font-semibold tracking-tight">{title}</h3>
        <p className="text-muted max-w-110 text-sm leading-relaxed">
          {description}
        </p>
        <p className="text-muted pt-1 font-mono text-[11px] leading-relaxed">
          {detail}
        </p>
      </div>
    </article>
  );
}
