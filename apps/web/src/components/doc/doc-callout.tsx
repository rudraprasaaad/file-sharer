import type { ReactNode } from "react";

export function DocCallout({ children }: { children: ReactNode }) {
  return (
    <div className="bg-surface ring-line flex gap-3 rounded-[14px] p-4 text-[15px] leading-relaxed ring-1">
      <svg
        viewBox="0 0 24 24"
        aria-hidden
        className="stroke-accent mt-0.5 size-5 shrink-0 fill-none"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M12 3 4 6v6c0 4.5 3.4 8.2 8 9 4.6-.8 8-4.5 8-9V6z" />
      </svg>
      <p>{children}</p>
    </div>
  );
}
