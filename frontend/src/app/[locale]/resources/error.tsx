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
    <div className="rounded-2xl border border-red-200 bg-white p-8 text-center shadow-sm">
      <h2 className="text-lg font-semibold text-slate-900">
        {t("errorTitle")}
      </h2>
      <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
        {c("genericError")}
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-6 cursor-pointer rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
      >
        {c("tryAgain")}
      </button>
    </div>
  );
}
