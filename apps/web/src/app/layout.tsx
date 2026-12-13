import type { ReactNode } from "react";
import "./globals.css";
import { connection } from "next/server";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: { default: "FileSharer", template: "%s · FileSharer" },
  description:
    "Share files with end-to-end encryption. No account, links that expire.",
};

export default async function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  await connection();

  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
