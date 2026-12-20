"use client";

import { useEffect } from "react";
import { useTranslations } from "next-intl";

export default function ResourcesError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useTranslations("Resources");
  const c = useTranslations("Common");

  useEffect(() => {
    console.error("Resources error:", error);
  }, [error]);

  return (
    <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-8 text-center flex flex-col items-center gap-2">
      <span className="material-symbols-outlined text-[40px] text-light-error" aria-hidden="true">
        error
      </span>
      <h2 className="text-[16px] font-semibold leading-6 text-light-on-surface font-headline">
        {t("errorTitle")}
      </h2>
      <p className="mx-auto max-w-md text-[14px] leading-5 text-light-on-surface-variant">
        {c("genericError")}
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-4 inline-flex items-center justify-center gap-2 px-4 py-2 rounded bg-light-primary text-light-on-primary text-[14px] font-medium leading-5 hover:bg-light-primary-container transition-colors cursor-pointer"
      >
        <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
          refresh
        </span>
        {c("tryAgain")}
      </button>
    </div>
  );
}
