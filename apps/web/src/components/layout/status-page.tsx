import type { ReactNode } from "react";
import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";

export function StatusPage({ children }: { children: ReactNode }) {
  return (
    <>
      <SiteHeader />
      <main id="main">
        <div className="max-w-140 mx-auto flex w-full flex-col px-5 pb-16 pt-10">
          {children}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
