"use client";

import "./globals.css";
import { ErrorStatusCard } from "@/components/layout/error-status-card";
import { cn } from "@/lib/cn";
import { fontMono, fontSans } from "./fonts";

export default function GlobalError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  return (
    <html lang="en" className={cn(fontSans.variable, fontMono.variable)}>
      <body>
        <main className="max-w-140 mx-auto flex min-h-dvh w-full items-center px-5 py-10">
          <div className="w-full">
            <ErrorStatusCard error={error} retry={retry} />
          </div>
        </main>
      </body>
    </html>
  );
}
