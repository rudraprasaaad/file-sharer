"use client";

import { useEffect, useRef, type ReactNode, type SyntheticEvent } from "react";

interface ModalDialogProps {
  open: boolean;
  labelledBy: string;
  onClose: () => void;
  children: ReactNode;
}

export function ModalDialog({
  open,
  labelledBy,
  onClose,
  children,
}: ModalDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  const handleCancel = (event: SyntheticEvent<HTMLDialogElement>) => {
    event.preventDefault();
    onClose();
  };
  const handleClose = () => {
    if (!dialogRef.current?.open) onClose();
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={labelledBy}
      onCancel={handleCancel}
      onClose={handleClose}
      className="bg-surface text-ink ring-line shadow-card open:animate-swap backdrop:bg-ink/40 backdrop:animate-veil max-w-130 m-auto max-h-[calc(100dvh-48px)] w-[calc(100%-48px)] overflow-y-auto overscroll-contain rounded-[20px] p-[clamp(20px,6vw,28px)] ring-1 max-[560px]:mb-2 max-[560px]:max-h-[calc(100dvh-16px)] max-[560px]:w-[calc(100%-16px)]"
    >
      {children}
    </dialog>
  );
}
