"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { buttonClassName } from "@/components/ui/button-variants";
import { StatusCard } from "@/components/ui/status-card";
import { errorDigest } from "@/lib/error-digest";

interface ErrorStatusCardProps {
  error: unknown;
  retry: () => void;
}

export function ErrorStatusCard({ error, retry }: ErrorStatusCardProps) {
  const digest = errorDigest(error);

  return (
    <StatusCard
      role="alert"
      title="Something went wrong"
      description="This page hit a problem on our side. Trying again usually fixes it."
      actions={
        <div className="flex flex-wrap justify-center gap-2">
          <Button size="lg" onClick={() => retry()}>
            Try again
          </Button>
          <Link
            href="/"
            className={buttonClassName({ variant: "outline", size: "lg" })}
          >
            Go home
          </Link>
        </div>
      }
      footnote={
        digest ? (
          <p className="text-muted font-mono text-xs">Reference: {digest}</p>
        ) : undefined
      }
    />
  );
}
