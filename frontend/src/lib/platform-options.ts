import type { PlatformLocale } from "@/lib/platform";

/**
 * The languages a tenant workspace can default to, and the translation keys
 * used to label them. Shared by the create and edit forms so the two stay in
 * sync.
 */
export const PLATFORM_LOCALES: PlatformLocale[] = ["en", "fr", "ar"];

export const PLATFORM_LOCALE_LABELS: Record<PlatformLocale, string> = {
  en: "localeEn",
  fr: "localeFr",
  ar: "localeAr",
};
