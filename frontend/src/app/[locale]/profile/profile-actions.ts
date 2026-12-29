"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";

import { routing } from "@/i18n/routing";
import { ApiError } from "@/lib/api";
import { updatePassword, updateProfile } from "@/lib/profile";
import { createSession, getSession } from "@/lib/session";
import { firstFieldErrors } from "@/lib/validation";
import type { PasswordFormState, ProfileFormState } from "./profile-form-state";

const PASSWORD_MIN = 8;

function resolveLocale(value: unknown): string {
  return typeof value === "string" && hasLocale(routing.locales, value)
    ? value
    : routing.defaultLocale;
}

function loginPath(locale: string): string {
  return `/${locale}/login`;
}

export async function updateProfileAction(
  _previousState: ProfileFormState,
  formData: FormData,
): Promise<ProfileFormState> {
  const session = await getSession();
  const locale = resolveLocale(formData.get("locale"));

  if (!session) {
    redirect(loginPath(locale));
  }

  const t = await getTranslations({ locale, namespace: "Validation" });
  const n = await getTranslations({ locale, namespace: "Notifications" });

  const name = String(formData.get("name") ?? "").trim();
  const fieldErrors: Record<string, string> = {};

  if (name === "") {
    fieldErrors.name = t("enterName");
  } else if (name.length > 255) {
    fieldErrors.name = t("nameMax");
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { status: "error", message: t("fixFields"), fieldErrors };
  }

  try {
    const profile = await updateProfile(session.token, { name });

    // Keep the sidebar / session in sync with the new name.
    await createSession({
      token: session.token,
      user: { ...session.user, name: profile.name },
    });
  } catch (error) {
    if (error instanceof ApiError) {
      if (error.status === 401) {
        redirect(loginPath(locale));
      }

      return {
        status: "error",
        message: error.message,
        fieldErrors: firstFieldErrors(error.errors),
      };
    }

    return { status: "error", message: n("profileUpdateFailed"), fieldErrors: {} };
  }

  revalidatePath(`/${locale}/profile`);

  return { status: "success", message: n("profileUpdated"), fieldErrors: {} };
}

export async function updatePasswordAction(
  _previousState: PasswordFormState,
  formData: FormData,
): Promise<PasswordFormState> {
  const session = await getSession();
  const locale = resolveLocale(formData.get("locale"));

  if (!session) {
    redirect(loginPath(locale));
  }

  const t = await getTranslations({ locale, namespace: "Validation" });
  const n = await getTranslations({ locale, namespace: "Notifications" });

  const current = String(formData.get("current_password") ?? "");
  const password = String(formData.get("password") ?? "");
  const confirmation = String(formData.get("password_confirmation") ?? "");

  const fieldErrors: Record<string, string> = {};

  if (current === "") {
    fieldErrors.current_password = t("enterCurrentPassword");
  }

  if (password === "") {
    fieldErrors.password = t("enterPassword");
  } else if (password.length < PASSWORD_MIN) {
    fieldErrors.password = t("passwordMin");
  }

  if (!fieldErrors.password && password !== confirmation) {
    fieldErrors.password_confirmation = t("passwordMismatch");
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { status: "error", message: t("fixFields"), fieldErrors };
  }

  try {
    await updatePassword(session.token, {
      current_password: current,
      password,
      password_confirmation: confirmation,
    });
  } catch (error) {
    if (error instanceof ApiError) {
      if (error.status === 401) {
        redirect(loginPath(locale));
      }

      const mapped = firstFieldErrors(error.errors);

      return {
        status: "error",
        message: Object.keys(mapped).length > 0 ? t("fixFields") : error.message,
        fieldErrors: mapped,
      };
    }

    return {
      status: "error",
      message: n("passwordUpdateFailed"),
      fieldErrors: {},
    };
  }

  revalidatePath(`/${locale}/profile`);

  return { status: "success", message: n("passwordUpdated"), fieldErrors: {} };
}
