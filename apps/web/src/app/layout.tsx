import type { ReactNode } from "react";
import "./globals.css";
import { connection } from "next/server";
import { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { fontMono, fontSans } from "./fonts";
import { cn } from "@/lib/cn";

export const metadata: Metadata = {
  title: {
    default: siteConfig.name,
    template: `%s · ${siteConfig.name}`,
  },
  description: siteConfig.description,
};

export default async function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  await connection();

  return (
    <html lang="en" className={cn(fontSans.variable, fontMono.variable)}>
      <body>{children}</body>
    </html>
  );
}
