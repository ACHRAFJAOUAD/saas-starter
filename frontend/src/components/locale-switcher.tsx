"use client";

import { useTransition, type ChangeEvent } from "react";
import { useLocale, useTranslations } from "next-intl";

import { usePathname, useRouter } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";

const localeLabels: Record<string, string> = {
  en: "English",
  fr: "Français",
  ar: "العربية",
};

export default function LocaleSwitcher() {
  const t = useTranslations("Common");
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function handleChange(event: ChangeEvent<HTMLSelectElement>) {
    const nextLocale = event.target.value;

    startTransition(() => {
      router.replace(pathname, { locale: nextLocale });
    });
  }

  return (
    <select
      value={locale}
      onChange={handleChange}
      disabled={isPending}
      aria-label={t("language")}
      className="cursor-pointer rounded border border-light-outline-variant bg-light-surface-container-lowest px-2.5 py-1.5 text-xs font-medium text-light-on-surface outline-none transition focus:border-light-primary focus:ring-2 focus:ring-light-primary/15 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {routing.locales.map((option) => (
        <option key={option} value={option}>
          {localeLabels[option]}
        </option>
      ))}
    </select>
  );
}
