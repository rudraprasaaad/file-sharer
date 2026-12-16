import { cn } from "@/lib/cn";
import { DocLines } from "../illustration-parts";
import s from "./bento.module.css";

const PLAIN =
  "9f a3 0c e7 5b d1 44 b8 2e f6 71 c9 3a 86 de 15 b8 44 d1 0c 9f e7 a3 5b 15 de 3a 71 f6 c9 86 2e".split(
    " ",
  );
const SEALED =
  "e7 2e 15 44 86 5b c9 0c f6 9f b8 de d1 3a a3 71 6a 9f e7 a3 5b 15 de 3a 4e f6 c9 86 2e b8 44 d1".split(
    " ",
  );

const BYTES = PLAIN.map((plain, i) => ({ plain, sealed: SEALED[i] }));

const CELL =
  "relative flex h-[30px] items-center justify-center overflow-hidden rounded-md font-mono text-[10px]";

export function SealedVisual() {
  return (
    <div className="flex w-full items-center justify-center gap-7">
      <div className="bg-surface shadow-card ring-line-strong h-37.5 w-30 gap-1.75 relative flex shrink-0 flex-col overflow-hidden rounded-[10px] px-3 py-3.5 ring-1">
        <span className="bg-ink h-1.75 block w-[55%] shrink-0 rounded-sm" />
        <DocLines count={10} className="h-1.25" />
        <span
          className={cn(
            s.loop,
            s.linear,
            s.docScan,
            s.fx,
            "bg-accent absolute inset-x-0 top-2.5 h-0.5 shadow-[0_0_14px_3px_var(--color-accent-soft)]",
          )}
        />
      </div>

      <svg
        viewBox="0 0 40 12"
        className="stroke-muted w-10 shrink-0 fill-none"
        strokeWidth={1.6}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M1 6h36M32 1l5 5-5 5" />
      </svg>

      <div className="max-w-95 gap-1.25 grid w-full flex-1 grid-cols-8">
        {BYTES.map(({ plain, sealed }) => (
          <span
            key={plain + sealed}
            className={cn(s.cell, CELL, "bg-canvas text-muted")}
          >
            {plain}
            <span
              className={cn(
                s.loop,
                s.seal,
                "bg-accent text-accent-ink absolute inset-0 flex items-center justify-center",
              )}
            >
              {sealed}
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}
