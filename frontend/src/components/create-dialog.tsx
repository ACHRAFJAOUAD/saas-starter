"use client";

import { useCallback, useState } from "react";
import type { ReactNode } from "react";

import Modal from "./modal";

type CreateDialogProps = {
  label: string;
  title: string;
  defaultOpen?: boolean;
  children: ReactNode;
};

// A "New …" button that reveals its form in a modal, keeping the create form
// separate from the table list.
export default function CreateDialog({
  label,
  title,
  defaultOpen = false,
  children,
}: CreateDialogProps) {
  const [open, setOpen] = useState(defaultOpen);
  const close = useCallback(() => {
    setOpen(false);

    // Drop the ?new=1 deep-link flag (used by the dashboard "New booking"
    // button) so a refresh or back-navigation doesn't reopen the dialog.
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);

      if (url.searchParams.has("new")) {
        url.searchParams.delete("new");
        window.history.replaceState(
          null,
          "",
          `${url.pathname}${url.search}${url.hash}`,
        );
      }
    }
  }, []);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex cursor-pointer items-center justify-center gap-2 rounded bg-light-primary px-4 py-2 text-[14px] font-medium leading-5 text-light-on-primary transition-colors hover:bg-light-primary-container"
      >
        <span
          className="material-symbols-outlined text-[18px]"
          aria-hidden="true"
        >
          add
        </span>
        {label}
      </button>

      <Modal open={open} onClose={close} title={title}>
        {children}
      </Modal>
    </>
  );
}
