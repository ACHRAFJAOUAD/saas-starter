"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";

import { routing } from "@/i18n/routing";
import { ApiError } from "@/lib/api";
import { PLATFORM_ROLES, type PlatformRole } from "@/lib/permissions";
import {
  createPlatformMember,
  deletePlatformMember,
  updatePlatformMember,
  type PlatformMemberInput,
} from "@/lib/platform";
import { getSession } from "@/lib/session";
import { firstFieldErrors } from "@/lib/validation";
import type { PlatformMemberFormState } from "./team-form-state";

export type PlatformMemberActionResult = {
  status: "success" | "error";
  message: string;
  fieldErrors: Record<string, string>;
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_MIN = 8;

function resolveLocale(value: unknown): string {
  return typeof value === "string" && hasLocale(routing.locales, value)
    ? value
    : routing.defaultLocale;
}

function loginPath(locale: string): string {
  return `/${locale}/login`;
}

function revalidateViews(locale: string): void {
  revalidatePath(`/${locale}/platform/team`);
}

async function validateMember(
  locale: string,
  values: {
    name: unknown;
    email: unknown;
    role: unknown;
    password: unknown;
  },
  passwordRequired: boolean,
): Promise<{
  fieldErrors: Record<string, string>;
  input: { name: string; email: string; role: PlatformRole; password: string };
}> {
  const t = await getTranslations({ locale, namespace: "Validation" });

  const name = String(values.name ?? "").trim();
  const email = String(values.email ?? "").trim();
  const role = String(values.role ?? "").trim();
  const password = String(values.password ?? "");

  const fieldErrors: Record<string, string> = {};

  if (name === "") {
    fieldErrors.name = t("enterName");
  } else if (name.length > 255) {
    fieldErrors.name = t("nameMax");
  }

  if (email === "") {
    fieldErrors.email = t("enterEmail");
  } else if (!EMAIL_PATTERN.test(email)) {
    fieldErrors.email = t("invalidEmail");
  }

  if (!PLATFORM_ROLES.includes(role as PlatformRole)) {
    fieldErrors.role = t("chooseRole");
  }

  if (passwordRequired && password === "") {
    fieldErrors.password = t("enterPassword");
  } else if (password !== "" && password.length < PASSWORD_MIN) {
    fieldErrors.password = t("passwordMin");
  }

  return {
    fieldErrors,
    input: {
      name,
      email,
      role: (PLATFORM_ROLES.includes(role as PlatformRole)
        ? role
        : "staff") as PlatformRole,
      password,
    },
  };
}

export async function createPlatformMemberAction(
  _previousState: PlatformMemberFormState,
  formData: FormData,
): Promise<PlatformMemberFormState> {
  const session = await getSession();
  const locale = resolveLocale(formData.get("locale"));

  if (!session) {
    redirect(loginPath(locale));
  }

  const t = await getTranslations({ locale, namespace: "Validation" });
  const n = await getTranslations({ locale, namespace: "Notifications" });

  const { fieldErrors, input } = await validateMember(
    locale,
    {
      name: formData.get("name"),
      email: formData.get("email"),
      role: formData.get("role"),
      password: formData.get("password"),
    },
    true,
  );

  if (Object.keys(fieldErrors).length > 0) {
    return { status: "error", message: t("fixFields"), fieldErrors };
  }

  try {
    await createPlatformMember(session.token, {
      name: input.name,
      email: input.email,
      password: input.password,
      platform_role: input.role,
    } satisfies PlatformMemberInput);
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

    return {
      status: "error",
      message: n("platformMemberCreateFailed"),
      fieldErrors: {},
    };
  }

  revalidateViews(locale);

  return {
    status: "success",
    message: n("platformMemberCreated"),
    fieldErrors: {},
  };
}

export async function updatePlatformMemberAction(
  locale: string,
  id: number,
  values: { name: string; email: string; role: string; password: string },
): Promise<PlatformMemberActionResult> {
  const session = await getSession();
  const resolvedLocale = resolveLocale(locale);

  if (!session) {
    redirect(loginPath(resolvedLocale));
  }

  const t = await getTranslations({
    locale: resolvedLocale,
    namespace: "Validation",
  });
  const n = await getTranslations({
    locale: resolvedLocale,
    namespace: "Notifications",
  });

  const { fieldErrors, input } = await validateMember(
    resolvedLocale,
    values,
    false,
  );

  if (Object.keys(fieldErrors).length > 0) {
    return { status: "error", message: t("fixFields"), fieldErrors };
  }

  const payload: Partial<PlatformMemberInput> = {
    name: input.name,
    email: input.email,
    platform_role: input.role,
  };

  // Only send a password when the member actually typed a new one.
  if (input.password !== "") {
    payload.password = input.password;
  }

  try {
    await updatePlatformMember(session.token, id, payload);
  } catch (error) {
    if (error instanceof ApiError) {
      if (error.status === 401) {
        redirect(loginPath(resolvedLocale));
      }

      return {
        status: "error",
        message: error.message,
        fieldErrors: firstFieldErrors(error.errors),
      };
    }

    return {
      status: "error",
      message: n("platformMemberUpdateFailed"),
      fieldErrors: {},
    };
  }

  revalidateViews(resolvedLocale);

  return {
    status: "success",
    message: n("platformMemberUpdated"),
    fieldErrors: {},
  };
}

export async function deletePlatformMemberAction(
  locale: string,
  id: number,
): Promise<PlatformMemberActionResult> {
  const session = await getSession();
  const resolvedLocale = resolveLocale(locale);

  if (!session) {
    redirect(loginPath(resolvedLocale));
  }

  const n = await getTranslations({
    locale: resolvedLocale,
    namespace: "Notifications",
  });

  try {
    await deletePlatformMember(session.token, id);
  } catch (error) {
    if (error instanceof ApiError) {
      if (error.status === 401) {
        redirect(loginPath(resolvedLocale));
      }

      return { status: "error", message: error.message, fieldErrors: {} };
    }

    return {
      status: "error",
      message: n("platformMemberDeleteFailed"),
      fieldErrors: {},
    };
  }

  revalidateViews(resolvedLocale);

  return {
    status: "success",
    message: n("platformMemberDeleted"),
    fieldErrors: {},
  };
}
