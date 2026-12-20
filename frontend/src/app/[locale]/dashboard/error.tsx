"use client";

import { useEffect } from "react";
import { useTranslations } from "next-intl";

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useTranslations("Dashboard");
  const c = useTranslations("Common");

  useEffect(() => {
    console.error("Dashboard error:", error);
  }, [error]);

  return (
    <div className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-8 text-center shadow-sm">
      <h2 className="font-headline text-[20px] font-semibold leading-7 text-light-on-surface">
        {t("errorTitle")}
      </h2>
      <p className="mx-auto mt-2 max-w-md text-[14px] leading-5 text-light-on-surface-variant">
        {c("genericError")}
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-6 cursor-pointer rounded bg-light-primary px-5 py-2.5 text-sm font-semibold text-light-on-primary transition hover:bg-light-primary-container"
      >
        {c("tryAgain")}
      </button>
    </div>
  );
}
