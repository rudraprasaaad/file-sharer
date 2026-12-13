import { cn } from "@/lib/cn";
import { siteConfig } from "@/config/site";

interface WordmarkProps {
  className?: string;
}

export function Wordmark({ className }: WordmarkProps) {
  return (
    <span
      className={cn(
        "inline-flex items-baseline font-[650] lowercase tracking-tight",
        className,
      )}
    >
      {siteConfig.name}
      <span
        aria-hidden
        className="bg-accent ml-[0.06em] inline-block size-[0.17em] rounded-full"
      />
    </span>
  );
}
