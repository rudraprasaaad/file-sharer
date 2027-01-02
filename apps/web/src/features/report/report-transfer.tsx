"use client";

import { useCallback, useState } from "react";
import { ModalDialog } from "@/components/ui/modal-dialog";
import { ReportPanel } from "./report-panel";

const TITLE_ID = "report-title";

interface ReportTransferProps {
  transferId: string;
  available: boolean;
}

export function ReportTransfer({ transferId, available }: ReportTransferProps) {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);

  return (
    <>
      {available && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="text-muted hover:text-ink -mt-3.5 min-h-11 self-center px-3 text-[13px] underline underline-offset-[3px] transition-colors duration-150"
        >
          Report this transfer
        </button>
      )}
      <ModalDialog open={open} labelledBy={TITLE_ID} onClose={close}>
        {open && (
          <ReportPanel
            transferId={transferId}
            titleId={TITLE_ID}
            onClose={close}
          />
        )}
      </ModalDialog>
    </>
  );
}
