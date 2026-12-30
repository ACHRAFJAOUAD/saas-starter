"use client";

import { useTranslations } from "next-intl";

import Modal from "./modal";

type ConfirmDialogProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  subject: string;
  confirmLabel: string;
  pendingLabel?: string;
  pending?: boolean;
  /** Overrides the default "delete" wording for non-destructive confirmations. */
  description?: string;
  onConfirm: () => void;
};

const cancelButtonClass =
  "cursor-pointer rounded border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2 text-[13px] font-medium leading-5 text-light-on-surface transition-colors hover:bg-light-surface-container-low disabled:cursor-not-allowed disabled:opacity-60";

const confirmButtonClass =
  "cursor-pointer rounded bg-light-error px-4 py-2 text-[13px] font-semibold leading-5 text-light-on-error transition-colors hover:bg-light-error-container hover:text-light-on-error-container disabled:cursor-not-allowed disabled:opacity-60";

export default function ConfirmDialog({
  open,
  onClose,
  title,
  subject,
  confirmLabel,
  pendingLabel,
  pending = false,
  description,
  onConfirm,
}: ConfirmDialogProps) {
  const c = useTranslations("Common");

  return (
    <Modal open={open} onClose={onClose} title={title}>
      <div className="flex items-start gap-3">
        <span
          className="material-symbols-outlined text-[22px] text-light-error"
          aria-hidden="true"
        >
          warning
        </span>
        <p className="text-[13px] leading-[18px] text-light-on-surface-variant">
          {description ?? c("deleteConfirmMessage", { name: subject })}
        </p>
      </div>

      <div className="mt-5 flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={onClose}
          disabled={pending}
          className={cancelButtonClass}
        >
          {c("cancel")}
        </button>

        <button
          type="button"
          onClick={onConfirm}
          disabled={pending}
          className={confirmButtonClass}
        >
          {pending ? (pendingLabel ?? c("deleting")) : confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
