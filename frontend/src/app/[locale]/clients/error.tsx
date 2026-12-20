"use client";

import { useEffect } from "react";
import { useTranslations } from "next-intl";

export default function ClientsError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useTranslations("Clients");
  const c = useTranslations("Common");

  useEffect(() => {
    console.error("Clients error:", error);
  }, [error]);

  return (
    <div className="mx-auto max-w-md rounded-md border border-light-error bg-light-surface-container-lowest p-8 text-center">
      <h2 className="text-[16px] font-semibold leading-6 text-light-on-surface font-headline">
        {t("errorTitle")}
      </h2>
      <p className="mx-auto mt-2 max-w-md text-[14px] leading-5 text-light-on-surface-variant">
        {c("genericError")}
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-6 inline-flex items-center justify-center gap-2 px-4 py-2 rounded bg-light-primary text-light-on-primary text-[14px] font-medium leading-5 hover:bg-light-primary-container transition-colors cursor-pointer"
      >
        {c("tryAgain")}
      </button>
    </div>
  );
}
