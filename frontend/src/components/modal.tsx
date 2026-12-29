"use client";

import {
  createContext,
  useContext,
  useEffect,
  useSyncExternalStore,
} from "react";
import type { ReactNode } from "react";
import { createPortal } from "react-dom";
import { useTranslations } from "next-intl";

const ModalCloseContext = createContext<() => void>(() => {});

// Lets a form rendered inside a <Modal> close it (e.g. after a successful save).
export function useModalClose() {
  return useContext(ModalCloseContext);
}

const emptySubscribe = () => () => {};

// True only after hydration — lets us portal to document.body without breaking SSR.
function useHydrated() {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
}

type ModalProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
};

export default function Modal({ open, onClose, title, children }: ModalProps) {
  const c = useTranslations("Common");
  const hydrated = useHydrated();

  useEffect(() => {
    if (!open) {
      return;
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    document.addEventListener("keydown", onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, onClose]);

  if (!open || !hydrated) {
    return null;
  }

  return createPortal(
    <ModalCloseContext.Provider value={onClose}>
      <div
        className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-light-on-surface/40 p-4 sm:items-center"
        onClick={onClose}
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-label={title}
          onClick={(event) => event.stopPropagation()}
          className="my-8 w-full max-w-lg rounded-md border border-light-outline-variant bg-light-surface-container-lowest shadow-lg"
        >
          <div className="flex items-center justify-between gap-4 border-b border-light-outline-variant px-6 py-4">
            <h2 className="font-headline text-[16px] font-semibold leading-6 text-light-on-surface">
              {title}
            </h2>
            <button
              type="button"
              aria-label={c("close")}
              onClick={onClose}
              className="cursor-pointer rounded p-1 text-light-on-surface-variant transition-colors hover:bg-light-surface-container-low hover:text-light-on-surface"
            >
              <span className="material-symbols-outlined text-[20px]">
                close
              </span>
            </button>
          </div>

          <div className="p-6">{children}</div>
        </div>
      </div>
    </ModalCloseContext.Provider>,
    document.body,
  );
}
