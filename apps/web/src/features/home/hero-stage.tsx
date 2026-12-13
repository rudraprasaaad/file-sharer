import { LogoMark } from "@/components/brand/logo-mark";
import { cn } from "@/lib/cn";
import s from "./hero-stage.module.css";

const SLICES = [
  ["9f", "e7"],
  ["a3", "71"],
  ["0c", "a3"],
  ["e7", "2e"],
  ["5b", "15"],
  ["d1", "44"],
  ["44", "86"],
  ["b8", "5b"],
  ["2e", "c9"],
  ["f6", "0c"],
  ["71", "f6"],
  ["c9", "9f"],
  ["3a", "b8"],
  ["86", "de"],
  ["de", "d1"],
  ["15", "3a"],
] as const;

const STORAGE_ROWS = [
  "9f a3 0c e7 5b d1 44 b8",
  "2e f6 71 c9 3a 86 de 15",
  "b8 44 d1 0c 9f e7 a3 5b",
  "15 de 3a 71 f6 c9 86 2e",
  "e7 9f 5b a3 44 0c b8 d1",
] as const;

const DOC_LINE_WIDTHS = [
  "w-[92%]",
  "w-[78%]",
  "w-[85%]",
  "w-[60%]",
  "w-[88%]",
  "w-[70%]",
  "w-[80%]",
] as const;

function DocLines({
  count,
  className = "h-0.75",
}: {
  count: number;
  className?: string;
}) {
  return DOC_LINE_WIDTHS.slice(0, count).map((width) => (
    <span
      key={width}
      className={cn("bg-placeholder block rounded-sm", width, className)}
    />
  ));
}

function DocThumb({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "bg-surface ring-line-strong gap-0.75 flex flex-col rounded-md ring-1",
        className,
      )}
    >
      <span className="bg-accent block h-1 w-3/5 rounded-sm" />
      <DocLines count={5} />
    </span>
  );
}

function PlainSlice() {
  return (
    <span className="bg-canvas ring-line flex flex-col gap-1 rounded-[5px] px-1 py-2 ring-1">
      <span className="bg-placeholder h-0.75 rounded-sm" />
      <span className="bg-placeholder h-0.75 w-[70%] rounded-sm" />
      <span className="bg-placeholder h-0.75 rounded-sm" />
      <span className="bg-placeholder h-0.75 w-1/2 rounded-sm" />
    </span>
  );
}

const STRIP_GRID = "grid h-full grid-cols-16 gap-1.5";

export function HeroStage() {
  return (
    <div
      aria-hidden
      className={cn(
        "bg-stage ring-line min-h-140 relative min-w-0 flex-[1_1_520px] overflow-hidden rounded-[28px] ring-1 max-sm:hidden",
        "bg-size-[20px_20px] bg-[radial-gradient(var(--color-line-strong)_1px,transparent_1.2px)]",
      )}
    >
      <div className="bg-surface shadow-card ring-line h-75 w-130 absolute left-7 top-7 flex flex-col overflow-hidden rounded-2xl ring-1">
        <div className="flex h-9 shrink-0 items-center gap-1.5 px-3.5 shadow-[inset_0_-1px_0_var(--color-line)]">
          <span className="bg-placeholder size-2.25 rounded-full" />
          <span className="bg-placeholder size-2.25 rounded-full" />
          <span className="bg-placeholder size-2.25 rounded-full" />
          <span className="bg-canvas text-muted mx-auto rounded-md px-2.5 py-0.5 font-mono text-[10px]">
            fragment
          </span>
          <span className="w-7" />
        </div>

        <div className="flex flex-1">
          <div className="w-13 flex shrink-0 flex-col items-center gap-3 py-3.5 shadow-[inset_-1px_0_0_var(--color-line)]">
            <LogoMark className="size-5.5" />
            <span className="bg-placeholder size-4.5 rounded-md" />
            <span className="bg-placeholder size-4.5 rounded-md" />
          </div>

          <div className="p-4.5 flex min-w-0 flex-1 flex-col gap-3.5">
            <div className={cn(s.loop, s.fileRow, "flex items-center gap-3")}>
              <DocThumb className="h-11.5 py-1.75 w-9 shrink-0 px-1.5" />
              <span className="gap-0.75 flex min-w-0 flex-col">
                <span className="text-[13px] font-semibold">
                  contract-final.pdf
                </span>
                <span className="text-muted font-mono text-[11px]">
                  18.4 MB · 16 chunks · AES-256-GCM
                </span>
              </span>
            </div>

            <div className="h-11.5 relative">
              <div className={STRIP_GRID}>
                {SLICES.map((_, index) => (
                  <PlainSlice key={index} />
                ))}
              </div>

              <div
                className={cn(
                  s.loop,
                  s.linear,
                  s.wipeOuter,
                  "absolute inset-0 overflow-hidden",
                )}
              >
                <div className={cn(s.loop, s.linear, s.wipeInner, STRIP_GRID)}>
                  {SLICES.map(([top, bottom], index) => (
                    <span
                      key={index}
                      className="bg-accent-soft ring-line flex flex-col items-center justify-center rounded-[5px] font-mono text-[8px] leading-[1.1] ring-1"
                    >
                      <span>{top}</span>
                      <span className="opacity-55">{bottom}</span>
                    </span>
                  ))}
                </div>
              </div>

              <span
                className={cn(
                  s.loop,
                  s.linear,
                  s.scan,
                  s.fx,
                  "bg-accent absolute -bottom-1.5 -left-0.5 -top-1.5 w-0.5 rounded-sm",
                  "shadow-[0_0_12px_2px_var(--color-accent-soft),0_0_4px_var(--color-accent)]",
                )}
              />

              <span
                className={cn(
                  s.loop,
                  s.packet,
                  s.packet1,
                  s.fx,
                  "bg-accent left-30 top-4.5 absolute size-2.5 rounded-[3px]",
                )}
              />
              <span
                className={cn(
                  s.loop,
                  s.packet,
                  s.packet2,
                  s.fx,
                  "bg-accent left-55 top-4.5 absolute size-2.5 rounded-[3px]",
                )}
              />
              <span
                className={cn(
                  s.loop,
                  s.packet,
                  s.packet3,
                  s.fx,
                  "bg-accent top-4.5 absolute left-80 size-2.5 rounded-[3px]",
                )}
              />
            </div>

            <div
              className={cn(
                s.loop,
                s.link,
                "bg-canvas ring-line py-1.75 pr-1.75 relative flex items-center gap-2 rounded-xl pl-3 ring-1",
              )}
            >
              <span className="min-w-0 flex-1 whitespace-nowrap font-mono text-xs">
                <span className="text-muted">/t/k7Qm2xVb</span>
                <span className="bg-accent text-accent-ink relative inline-block overflow-hidden rounded px-1 align-bottom">
                  #nE4vR9pLq2…
                  <span
                    className={cn(
                      s.loop,
                      s.shine,
                      s.fx,
                      "bg-linear-to-r via-accent-ink/55 absolute inset-y-0 left-0 w-2/5 from-transparent to-transparent",
                    )}
                  />
                </span>
              </span>
              <span className="bg-ink text-canvas h-7.5 relative flex items-center rounded-lg px-3 text-xs font-semibold">
                Copy
                <span
                  className={cn(
                    s.loop,
                    s.copied,
                    "bg-ink absolute inset-0 flex items-center justify-center rounded-lg",
                  )}
                >
                  Copied
                </span>
              </span>
              <span
                className={cn(
                  s.loop,
                  s.callout,
                  "bg-ink text-canvas left-21 top-12.5 py-1.25 absolute whitespace-nowrap rounded-lg px-2.5 text-[11px] font-medium",
                )}
              >
                ↑ the key stays in your browser
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-surface shadow-card ring-line top-88 w-62.5 absolute left-7 flex flex-col gap-2 rounded-2xl p-3.5 ring-1">
        <span className="flex items-center justify-between">
          <span className="flex items-center gap-2 text-xs font-semibold">
            <svg
              viewBox="0 0 24 24"
              className="stroke-muted size-3.5 fill-none"
              strokeWidth={2}
              strokeLinecap="round"
            >
              <rect x="3" y="4" width="18" height="7" rx="2" />
              <rect x="3" y="13" width="18" height="7" rx="2" />
            </svg>
            What storage sees
          </span>
          <span className="text-muted font-mono text-[10px]">R2</span>
        </span>
        {STORAGE_ROWS.map((row) => (
          <span
            key={row}
            className={cn(
              s.loop,
              s.srow,
              "text-muted font-mono text-[11px] tracking-[0.04em]",
            )}
          >
            {row}
          </span>
        ))}
        <span className="bg-canvas text-muted mt-0.5 self-start rounded-md px-2 py-1 text-[10px] font-medium">
          no names · no key · just noise
        </span>
      </div>

      <div
        className={cn(
          s.loop,
          s.phone,
          "bg-surface shadow-card ring-line top-74 h-95 w-50 absolute right-6 flex flex-col gap-2.5 rounded-[34px] p-3 ring-1",
        )}
      >
        <span className="bg-canvas w-15 h-4 self-center rounded-xl" />
        <span className="flex items-center justify-between">
          <span className="text-xs font-semibold">1 file for you</span>
          <span
            className={cn(
              s.loop,
              s.done,
              "bg-accent size-4.5 flex items-center justify-center rounded-full",
            )}
          >
            <svg
              viewBox="0 0 24 24"
              className="stroke-accent-ink size-2.5 fill-none"
              strokeWidth={3.5}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m5 12.5 4.5 4.5L19 7.5" />
            </svg>
          </span>
        </span>
        <div className="bg-canvas relative h-32 overflow-hidden rounded-xl">
          <div
            className={cn(
              s.loop,
              s.reveal,
              "bg-surface shadow-card inset-x-5.5 gap-1.25 absolute inset-y-2.5 flex flex-col rounded-md p-2.5",
            )}
          >
            <span className="bg-accent h-1.25 block w-[55%] rounded-sm" />
            <DocLines count={7} className="h-1.25" />
          </div>
          <span
            className={cn(
              s.loop,
              s.decrypting,
              s.fx,
              "-translate-1/2 bg-ink text-canvas absolute left-1/2 top-1/2 whitespace-nowrap rounded-md px-2 py-1 text-[10px] font-semibold",
            )}
          >
            Decrypting…
          </span>
        </div>
        <span className="text-[11px] font-semibold">contract-final.pdf</span>
        <span className="bg-accent text-accent-ink h-8.5 flex items-center justify-center rounded-[10px] text-xs font-semibold">
          Save file
        </span>
      </div>

      <div
        className={cn(
          s.loop,
          s.ghost,
          s.fx,
          "bg-surface shadow-card ring-line left-24.5 top-20.5 w-57.5 absolute flex items-center gap-2.5 rounded-xl px-2.5 py-2 ring-1",
        )}
      >
        <DocThumb className="p-1.25 h-9 w-7" />
        <span className="text-xs font-semibold">contract-final.pdf</span>
      </div>
      <svg
        viewBox="0 0 24 24"
        className={cn(
          s.loop,
          s.cursor,
          s.fx,
          "left-37.5 size-5.5 absolute top-28",
        )}
      >
        <path
          d="M5 3l14 8-6 1.5L10 19z"
          className="fill-ink stroke-canvas"
          strokeWidth={1.5}
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}
