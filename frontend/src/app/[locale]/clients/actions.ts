"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";

import { routing } from "@/i18n/routing";
import { ApiError } from "@/lib/api";
import {
  createClient,
  deleteClient,
  updateClient,
  type ClientInput,
} from "@/lib/clients";
import { getSession } from "@/lib/session";
import { firstFieldErrors } from "@/lib/validation";
import type { ClientFormState } from "./client-form-state";

export type ClientActionResult = {
  status: "success" | "error";
  message: string;
  fieldErrors: Record<string, string>;
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function resolveLocale(value: unknown): string {
  return typeof value === "string" && hasLocale(routing.locales, value)
    ? value
    : routing.defaultLocale;
}

function loginPath(locale: string): string {
  return `/${locale}/login`;
}

function revalidateClientViews(locale: string): void {
  revalidatePath(`/${locale}/clients`);
  revalidatePath(`/${locale}/bookings`);
  revalidatePath(`/${locale}/dashboard`);
}

async function validateClient(
  locale: string,
  values: {
    name: unknown;
    phone: unknown;
    email: unknown;
  },
): Promise<{ fieldErrors: Record<string, string>; input: ClientInput }> {
  const t = await getTranslations({ locale, namespace: "Validation" });

  const name = String(values.name ?? "").trim();
  const phone = String(values.phone ?? "").trim();
  const email = String(values.email ?? "").trim();

  const fieldErrors: Record<string, string> = {};

  if (name === "") {
    fieldErrors.name = t("enterName");
  } else if (name.length > 255) {
    fieldErrors.name = t("nameMax");
  }

  if (phone.length > 30) {
    fieldErrors.phone = t("phoneMax");
  }

  if (email !== "" && !EMAIL_PATTERN.test(email)) {
    fieldErrors.email = t("invalidEmail");
  }

  return {
    fieldErrors,
    input: {
      name,
      phone: phone === "" ? null : phone,
      email: email === "" ? null : email,
    },
  };
}

export async function createClientAction(
  _previousState: ClientFormState,
  formData: FormData,
): Promise<ClientFormState> {
  const session = await getSession();

  const locale = resolveLocale(formData.get("locale"));

  if (!session) {
    redirect(loginPath(locale));
  }

  const t = await getTranslations({ locale, namespace: "Validation" });
  const n = await getTranslations({ locale, namespace: "Notifications" });

  const { fieldErrors, input } = await validateClient(locale, {
    name: formData.get("name"),
    phone: formData.get("phone"),
    email: formData.get("email"),
  });

  if (Object.keys(fieldErrors).length > 0) {
    return {
      status: "error",
      message: t("fixFields"),
      fieldErrors,
    };
  }

  try {
    await createClient(session.token, input);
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
      message: n("clientCreateFailed"),
      fieldErrors: {},
    };
  }

  revalidateClientViews(locale);

  return {
    status: "success",
    message: n("clientCreated"),
    fieldErrors: {},
  };
}

export async function updateClientAction(
  locale: string,
  id: number,
  values: { name: string; phone: string; email: string },
): Promise<ClientActionResult> {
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

  const { fieldErrors, input } = await validateClient(resolvedLocale, values);

  if (Object.keys(fieldErrors).length > 0) {
    return {
      status: "error",
      message: t("fixFields"),
      fieldErrors,
    };
  }

  try {
    await updateClient(session.token, id, input);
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
      message: n("clientUpdateFailed"),
      fieldErrors: {},
    };
  }

  revalidateClientViews(resolvedLocale);

  return { status: "success", message: n("clientUpdated"), fieldErrors: {} };
}

export async function deleteClientAction(
  locale: string,
  id: number,
): Promise<ClientActionResult> {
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
    await deleteClient(session.token, id);
  } catch (error) {
    if (error instanceof ApiError) {
      if (error.status === 401) {
        redirect(loginPath(resolvedLocale));
      }

      return { status: "error", message: error.message, fieldErrors: {} };
    }

    return {
      status: "error",
      message: n("clientDeleteFailed"),
      fieldErrors: {},
    };
  }

  revalidateClientViews(resolvedLocale);

  return { status: "success", message: n("clientDeleted"), fieldErrors: {} };
}
