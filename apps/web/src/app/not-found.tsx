import type { Metadata } from "next";
import Link from "next/link";
import { StatusPage } from "@/components/layout/status-page";
import { buttonClassName } from "@/components/ui/button-variants";
import { StatusCard } from "@/components/ui/status-card";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <StatusPage>
      <StatusCard
        title="This page doesn’t exist"
        description="Check the address, or start a new transfer."
        actions={
          <Link
            href="/"
            className={buttonClassName({ variant: "primary", size: "lg" })}
          >
            Send files
          </Link>
        }
      />
    </StatusPage>
  );
}
