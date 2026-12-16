import Link from "next/link";
import { buttonClassName } from "@/components/ui/button-variants";
import { Container } from "@/components/layout/container";

export function ClosingCta() {
  return (
    <Container>
      <div className="bg-surface ring-line flex flex-wrap items-center justify-between gap-6 rounded-[28px] px-10 py-8 ring-1">
        <div className="flex flex-col gap-2">
          <h2 className="text-[32px] font-bold leading-[1.1] tracking-[-0.035em]">
            Send something private.
          </h2>
          <p className="text-muted text-[15px]">
            Drop a file, get a link in seconds.
          </p>
        </div>
        <Link href="/#send" className={buttonClassName({ size: "xl" })}>
          Choose files
          <svg
            viewBox="0 0 24 24"
            aria-hidden
            className="size-4 fill-none stroke-current"
            strokeWidth={2.2}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M12 19V5M6 11l6-6 6 6" />
          </svg>
        </Link>
      </div>
    </Container>
  );
}
