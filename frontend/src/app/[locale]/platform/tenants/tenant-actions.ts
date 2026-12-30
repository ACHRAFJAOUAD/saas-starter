"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";

import { routing } from "@/i18n/routing";
import { ApiError } from "@/lib/api";
import {
  createTenant,
  createTenantAdministrator,
  deleteTenant,
  updateTenant,
  type PlatformLocale,
  type TenantInput,
  type TenantStatus,
} from "@/lib/platform";
import { getSession } from "@/lib/session";
import { firstFieldErrors } from "@/lib/validation";
import type { TenantFormState } from "./tenant-form-state";

export type TenantActionResult = {
  status: "success" | "error";
  message: string;
  fieldErrors: Record<string, string>;
};

const LOCALES: PlatformLocale[] = ["en", "fr", "ar"];
const SLUG_PATTERN = /^[A-Za-z0-9_-]+$/;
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
  revalidatePath(`/${locale}/platform`);
  revalidatePath(`/${locale}/platform/tenants`);
}

type BaseInput = {
  name: string;
  slug: string;
  locale: PlatformLocale;
};

async function validateBase(
  locale: string,
  values: { name: unknown; slug: unknown; locale: unknown },
): Promise<{ fieldErrors: Record<string, string>; input: BaseInput }> {
  const t = await getTranslations({ locale, namespace: "Validation" });

  const name = String(values.name ?? "").trim();
  const slug = String(values.slug ?? "").trim();
  const resolved = String(values.locale ?? "").trim();

  const fieldErrors: Record<string, string> = {};

  if (name === "") {
    fieldErrors.name = t("enterTenantName");
  } else if (name.length > 255) {
    fieldErrors.name = t("nameMax");
  }

  if (slug === "") {
    fieldErrors.slug = t("enterSlug");
  } else if (slug.length > 255) {
    fieldErrors.slug = t("nameMax");
  } else if (!SLUG_PATTERN.test(slug)) {
    fieldErrors.slug = t("invalidSlug");
  }

  if (!LOCALES.includes(resolved as PlatformLocale)) {
    fieldErrors.locale = t("chooseLocale");
  }

  return {
    fieldErrors,
    input: {
      name,
      slug,
      locale: (LOCALES.includes(resolved as PlatformLocale)
        ? resolved
        : "fr") as PlatformLocale,
    },
  };
}

export async function createTenantAction(
  _previousState: TenantFormState,
  formData: FormData,
): Promise<TenantFormState> {
  const session = await getSession();
  const locale = resolveLocale(formData.get("locale"));

  if (!session) {
    redirect(loginPath(locale));
  }

  const t = await getTranslations({ locale, namespace: "Validation" });
  const n = await getTranslations({ locale, namespace: "Notifications" });

  const { fieldErrors, input } = await validateBase(locale, {
    name: formData.get("name"),
    slug: formData.get("slug"),
    locale: formData.get("locale_target"),
  });

  const adminName = String(formData.get("admin_name") ?? "").trim();
  const adminEmail = String(formData.get("admin_email") ?? "").trim();
  const adminPassword = String(formData.get("admin_password") ?? "");

  if (adminEmail !== "" && !EMAIL_PATTERN.test(adminEmail)) {
    fieldErrors.admin_email = t("invalidEmail");
  }

  // A password without an email can't be used, and vice versa the email alone
  // is fine (the backend falls back to a default password).
  if (adminPassword !== "" && adminEmail === "") {
    fieldErrors.admin_email = t("enterEmail");
  }

  if (adminPassword !== "" && adminPassword.length < PASSWORD_MIN) {
    fieldErrors.admin_password = t("passwordMin");
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { status: "error", message: t("fixFields"), fieldErrors };
  }

  const payload: TenantInput = {
    name: input.name,
    slug: input.slug,
    locale: input.locale,
  };

  if (adminEmail !== "") {
    payload.admin_email = adminEmail;

    if (adminName !== "") {
      payload.admin_name = adminName;
    }

    if (adminPassword !== "") {
      payload.admin_password = adminPassword;
    }
  }

  try {
    await createTenant(session.token, payload);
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
      message: n("tenantCreateFailed"),
      fieldErrors: {},
    };
  }

  revalidateViews(locale);

  return { status: "success", message: n("tenantCreated"), fieldErrors: {} };
}

export async function createTenantAdminAction(
  locale: string,
  id: number,
  values: { name: string; email: string; password: string },
): Promise<TenantActionResult> {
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

  const name = values.name.trim();
  const email = values.email.trim();
  const password = values.password;

  const fieldErrors: Record<string, string> = {};

  if (email === "") {
    fieldErrors.admin_email = t("enterEmail");
  } else if (!EMAIL_PATTERN.test(email)) {
    fieldErrors.admin_email = t("invalidEmail");
  }

  if (password !== "" && password.length < PASSWORD_MIN) {
    fieldErrors.admin_password = t("passwordMin");
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { status: "error", message: t("fixFields"), fieldErrors };
  }

  try {
    await createTenantAdministrator(session.token, id, {
      email,
      ...(name !== "" ? { name } : {}),
      ...(password !== "" ? { password } : {}),
    });
  } catch (error) {
    if (error instanceof ApiError) {
      if (error.status === 401) {
        redirect(loginPath(resolvedLocale));
      }

      // Prefix backend field names so they line up with the dialog's keys.
      const fieldErrorsFromApi: Record<string, string> = {};

      for (const [field, message] of Object.entries(
        firstFieldErrors(error.errors),
      )) {
        fieldErrorsFromApi[`admin_${field}`] = message;
      }

      return {
        status: "error",
        message: error.message,
        fieldErrors: fieldErrorsFromApi,
      };
    }

    return {
      status: "error",
      message: n("tenantAdminCreateFailed"),
      fieldErrors: {},
    };
  }

  revalidateViews(resolvedLocale);
  revalidatePath(`/${resolvedLocale}/platform/tenants/${id}`);

  return {
    status: "success",
    message: n("tenantAdminCreated"),
    fieldErrors: {},
  };
}

export async function updateTenantAction(
  locale: string,
  id: number,
  values: { name: string; slug: string; locale: string },
): Promise<TenantActionResult> {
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

  const { fieldErrors, input } = await validateBase(resolvedLocale, values);

  if (Object.keys(fieldErrors).length > 0) {
    return { status: "error", message: t("fixFields"), fieldErrors };
  }

  try {
    await updateTenant(session.token, id, {
      name: input.name,
      slug: input.slug,
      locale: input.locale,
    });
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
      message: n("tenantUpdateFailed"),
      fieldErrors: {},
    };
  }

  revalidateViews(resolvedLocale);

  return { status: "success", message: n("tenantUpdated"), fieldErrors: {} };
}

export async function setTenantStatusAction(
  locale: string,
  id: number,
  status: TenantStatus,
): Promise<TenantActionResult> {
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
    await updateTenant(session.token, id, { status });
  } catch (error) {
    if (error instanceof ApiError) {
      if (error.status === 401) {
        redirect(loginPath(resolvedLocale));
      }

      return { status: "error", message: error.message, fieldErrors: {} };
    }

    return {
      status: "error",
      message: n("tenantUpdateFailed"),
      fieldErrors: {},
    };
  }

  revalidateViews(resolvedLocale);

  return { status: "success", message: n("tenantUpdated"), fieldErrors: {} };
}

export async function deleteTenantAction(
  locale: string,
  id: number,
): Promise<TenantActionResult> {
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
    await deleteTenant(session.token, id);
  } catch (error) {
    if (error instanceof ApiError) {
      if (error.status === 401) {
        redirect(loginPath(resolvedLocale));
      }

      return { status: "error", message: error.message, fieldErrors: {} };
    }

    return {
      status: "error",
      message: n("tenantDeleteFailed"),
      fieldErrors: {},
    };
  }

  revalidateViews(resolvedLocale);

  return { status: "success", message: n("tenantDeleted"), fieldErrors: {} };
}
