"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type MouseEvent,
} from "react";
import { cn } from "@/lib/cn";

const READING_LINE = 140;
const DOT_SIZE = 6;

interface DocNavItem {
  readonly id: string;
  readonly label: string;
}

interface Selection {
  readonly id: string | null;
  readonly slide: boolean;
}

function sectionAtReadingLine(items: readonly DocNavItem[]): string | null {
  const first = items[0]?.id ?? null;
  const viewport = window.innerHeight;
  const scrollable = document.documentElement.scrollHeight - viewport;
  if (scrollable <= 0 || window.scrollY <= 0) return first;

  const remaining = Math.max(0, scrollable - window.scrollY);
  const progress = Math.max(0, 1 - remaining / Math.min(viewport, scrollable));
  const line = READING_LINE + (viewport - READING_LINE) * progress;

  return items.reduce((current, { id }) => {
    const heading = document.getElementById(id);
    return heading && heading.getBoundingClientRect().top <= line
      ? id
      : current;
  }, first);
}

export function DocNav({ items }: { items: readonly DocNavItem[] }) {
  const [selection, setSelection] = useState<Selection>({
    id: null,
    slide: false,
  });
  const navRef = useRef<HTMLElement>(null);
  const dotRef = useRef<HTMLSpanElement>(null);
  const activeLinkRef = useRef<HTMLAnchorElement>(null);
  const pickedRef = useRef<{ id: string; scrollY: number | null } | null>(null);

  const select = useCallback((id: string | null) => {
    setSelection((current) =>
      current.id === id ? current : { id, slide: current.id !== null },
    );
  }, []);

  const pick = useCallback(
    (id: string) => {
      const picked = { id, scrollY: null as number | null };
      pickedRef.current = picked;
      select(id);
      requestAnimationFrame(() => {
        picked.scrollY = window.scrollY;
      });
    },
    [select],
  );

  useEffect(() => {
    let frame = 0;

    const sync = () => {
      const picked = pickedRef.current;
      if (picked) {
        const moved =
          picked.scrollY !== null &&
          Math.abs(window.scrollY - picked.scrollY) > 1;
        if (!moved) return;
        pickedRef.current = null;
      }
      select(sectionAtReadingLine(items));
    };
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(sync);
    };
    const followHash = () => {
      const id = window.location.hash.slice(1);
      if (items.some((item) => item.id === id)) pick(id);
      else schedule();
    };

    const start = requestAnimationFrame(followHash);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    window.addEventListener("hashchange", followHash);
    return () => {
      cancelAnimationFrame(start);
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("hashchange", followHash);
    };
  }, [items, pick, select]);

  useLayoutEffect(() => {
    const nav = navRef.current;
    if (!nav) return;

    const placeDot = () => {
      const link = activeLinkRef.current;
      if (!link) return;
      const middle = link.offsetTop + link.offsetHeight / 2;
      dotRef.current?.style.setProperty(
        "--tw-translate-y",
        `${middle - DOT_SIZE / 2}px`,
      );
    };
    const revealLink = () => {
      const link = activeLinkRef.current;
      if (!link) return;
      const bottom = link.offsetTop + link.offsetHeight;
      if (link.offsetTop < nav.scrollTop) nav.scrollTop = link.offsetTop;
      else if (bottom > nav.scrollTop + nav.clientHeight)
        nav.scrollTop = bottom - nav.clientHeight;
    };

    placeDot();
    revealLink();
    const observer = new ResizeObserver(placeDot);
    observer.observe(nav);
    return () => observer.disconnect();
  }, [selection.id]);

  const handleClick = (event: MouseEvent, id: string) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
      return;
    pick(id);
  };

  return (
    <nav
      ref={navRef}
      aria-labelledby="on-this-page"
      className="relative flex max-w-60 flex-col gap-1 min-[880px]:sticky min-[880px]:top-6 min-[880px]:max-h-[calc(100dvh-48px)] min-[880px]:w-60 min-[880px]:shrink-0 min-[880px]:overflow-y-auto"
    >
      <span
        ref={dotRef}
        aria-hidden
        className={cn(
          "bg-accent pointer-events-none absolute left-0 top-0 hidden size-1.5 translate-y-0 rounded-full",
          selection.id !== null && "min-[880px]:block",
          selection.slide &&
            "ease-out-strong transition-transform duration-[320ms]",
        )}
      />
      <h2
        id="on-this-page"
        className="text-muted px-3 pb-1.5 text-xs font-semibold"
      >
        On this page
      </h2>
      <ul className="flex flex-col">
        {items.map(({ id, label }) => {
          const active = id === selection.id;
          return (
            <li key={id}>
              <a
                ref={active ? activeLinkRef : undefined}
                href={`#${id}`}
                aria-current={active ? "true" : undefined}
                onClick={(event) => handleClick(event, id)}
                className={cn(
                  "hover:bg-placeholder hover:text-ink block rounded-lg px-3 py-2 text-sm transition-colors duration-200 focus-visible:-outline-offset-2",
                  active ? "text-ink" : "text-muted",
                )}
              >
                {label}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
