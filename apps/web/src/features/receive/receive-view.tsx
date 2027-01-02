"use client";

import Link from "next/link";
import { ReportTransfer } from "@/features/report/report-transfer";
import { cn } from "@/lib/cn";
import { DecryptionPanel } from "./components/decryption-panel";
import { FilesCard } from "./components/files-card";
import { PasswordCard } from "./components/password-card";
import {
  ErrorCard,
  IncompleteLinkCard,
  OpeningCard,
  TamperedCard,
  UnavailableCard,
} from "./components/status-cards";
import { TransferFacts } from "./components/transfer-facts";
import { useReceiveflow } from "./use-receive-flow";

export function ReceiveView({ transferId }: { transferId: string }) {
  const { state, submitPassword, save, cancel, dismissTampered } =
    useReceiveflow(transferId);
  const wide = state.status === "ready";
  const focused =
    state.status === "ready" && state.focusId
      ? state.fileStates[state.focusId]
      : undefined;
  const tamperedLeftover =
    focused?.status === "tampered" ? focused.leftoverName : undefined;

  return (
    <div
      className={cn(
        "mx-auto flex w-full flex-col gap-5 px-5 pb-16 pt-10",
        wide ? "max-w-270" : "max-w-140",
      )}
    >
      <div className="flex flex-wrap items-start gap-6">
        <div
          className={cn(
            "mx-auto flex min-w-0 flex-[1_1_440px] flex-col gap-5",
            wide ? "max-w-130" : "max-w-140",
          )}
        >
          {state.status === "opening" && <OpeningCard step={state.step} />}
          {state.status === "password" && (
            <PasswordCard
              wrong={state.wrong}
              lockedMessage={state.lockedMessage}
              checking={state.checking}
              onSubmit={(password) => void submitPassword(password)}
            />
          )}
          {state.status === "unavailable" && (
            <UnavailableCard leftoverName={state.leftoverName} />
          )}
          {state.status === "incomplete-link" && <IncompleteLinkCard />}
          {state.status === "error" && <ErrorCard message={state.message} />}
          {state.status === "ready" &&
            (state.tamperedNotice ? (
              <TamperedCard
                leftoverName={tamperedLeftover}
                onBack={dismissTampered}
              />
            ) : (
              <FilesCard
                files={state.files}
                fileStates={state.fileStates}
                expiresAt={state.expiresAt}
                onSave={save}
                onCancel={cancel}
              />
            ))}
        </div>

        {state.status === "ready" && (
          <aside
            aria-label="About this transfer"
            className="flex min-w-0 flex-[1_1_420px] flex-col gap-4"
          >
            <DecryptionPanel
              file={
                state.files.find((file) => file.fileId === state.focusId) ??
                null
              }
              state={
                (state.focusId && state.fileStates[state.focusId]) || {
                  status: "idle",
                }
              }
            />
            <TransferFacts
              expiresAt={state.expiresAt}
              hasPassword={state.hasPassword}
            />
          </aside>
        )}
      </div>

      <p className="text-muted text-center text-[13px]">
        Anyone with this link can open these files.{" "}
        <Link
          href="/security"
          className="text-ink underline-offset-4 hover:underline"
        >
          How we protect them
        </Link>
      </p>
      <ReportTransfer
        transferId={transferId}
        available={state.status === "password" || state.status === "ready"}
      />
    </div>
  );
}
