"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useTranslations } from "next-intl";
import { toast } from "react-toastify";

import { useRouter } from "@/i18n/navigation";

export default function LogoutButton() {
  const t = useTranslations("Auth");
  const c = useTranslations("Common");
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    if (!confirming) {
      return;
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setConfirming(false);
      }
    };

    document.addEventListener("keydown", onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [confirming]);

  async function handleLogout() {
    setLoading(true);

    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
      });

      if (!response.ok) {
        throw new Error("Logout failed.");
      }

      setConfirming(false);
      router.replace("/login");
      router.refresh();
      toast.success(t("signedOut"));
    } catch {
      setLoading(false);
      toast.error(t("logoutError"));
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setConfirming(true)}
        disabled={loading}
        className="cursor-pointer rounded bg-light-error px-4 py-2 text-sm font-semibold text-light-on-error transition-colors hover:bg-light-error-container hover:text-light-on-error-container disabled:cursor-not-allowed disabled:opacity-60"
      >
        {t("signOut")}
      </button>

      {confirming &&
        createPortal(
          <div
            role="presentation"
            onPointerDown={() => {
              if (!loading) {
                setConfirming(false);
              }
            }}
            className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/40 p-4"
          >
            <div
              role="alertdialog"
              aria-modal="true"
              aria-labelledby="logout-confirm-title"
              aria-describedby="logout-confirm-description"
              onPointerDown={(event) => event.stopPropagation()}
              className="w-full max-w-sm rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-5 shadow-lg"
            >
              <div className="flex items-start gap-3">
                <span
                  className="material-symbols-outlined text-[22px] text-light-error"
                  aria-hidden="true"
                >
                  logout
                </span>
                <div className="flex flex-col gap-1.5">
                  <h2
                    id="logout-confirm-title"
                    className="font-headline text-[16px] font-semibold leading-6 text-light-on-surface"
                  >
                    {t("logoutConfirmTitle")}
                  </h2>
                  <p
                    id="logout-confirm-description"
                    className="text-[13px] leading-[18px] text-light-on-surface-variant"
                  >
                    {t("logoutConfirmMessage")}
                  </p>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setConfirming(false)}
                  disabled={loading}
                  className="cursor-pointer rounded border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2 text-[13px] font-medium leading-5 text-light-on-surface transition-colors hover:bg-light-surface-container-low disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {c("cancel")}
                </button>

                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={loading}
                  className="cursor-pointer rounded bg-light-error px-4 py-2 text-[13px] font-semibold leading-5 text-light-on-error transition-colors hover:bg-light-error-container hover:text-light-on-error-container disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? t("signingOut") : t("signOut")}
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
