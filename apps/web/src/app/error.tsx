"use client";

import { ErrorStatusCard } from "@/components/layout/error-status-card";
import { StatusPage } from "@/components/layout/status-page";

export default function Error({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  return (
    <StatusPage>
      <ErrorStatusCard error={error} retry={retry} />
    </StatusPage>
  );
}
