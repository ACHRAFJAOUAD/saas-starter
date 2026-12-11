"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";

import { routing } from "@/i18n/routing";
import { ApiError } from "@/lib/api";
import {
  createResource,
  deleteResource,
  updateResource,
  type ResourceInput,
  type ResourceStatus,
} from "@/lib/resources";
import { getSession } from "@/lib/session";
import { firstFieldErrors } from "@/lib/validation";
import type { ResourceFormState } from "./resource-form-state";

export type ResourceActionResult = {
  status: "success" | "error";
  message: string;
  fieldErrors: Record<string, string>;
};

const RESOURCE_STATUSES: ResourceStatus[] = ["available", "maintenance"];

function resolveLocale(value: unknown): string {
  return typeof value === "string" && hasLocale(routing.locales, value)
    ? value
    : routing.defaultLocale;
}

function loginPath(locale: string): string {
  return `/${locale}/login`;
}

function revalidateResourceViews(locale: string): void {
  revalidatePath(`/${locale}/resources`);
  revalidatePath(`/${locale}/bookings`);
  revalidatePath(`/${locale}/dashboard`);
}

async function validateResource(
  locale: string,
  values: {
    name: unknown;
    price: unknown;
    status: unknown;
  },
): Promise<{ fieldErrors: Record<string, string>; input: ResourceInput }> {
  const t = await getTranslations({ locale, namespace: "Validation" });

  const name = String(values.name ?? "").trim();
  const priceRaw = String(values.price ?? "").trim();
  const status = String(values.status ?? "");

  const fieldErrors: Record<string, string> = {};

  if (name === "") {
    fieldErrors.name = t("enterName");
  } else if (name.length > 255) {
    fieldErrors.name = t("nameMax");
  }

  const price = Number(priceRaw);

  if (priceRaw === "") {
    fieldErrors.price_per_day = t("enterPrice");
  } else if (!Number.isFinite(price) || price < 0) {
    fieldErrors.price_per_day = t("priceMin");
  }

  if (!RESOURCE_STATUSES.includes(status as ResourceStatus)) {
    fieldErrors.status = t("invalidStatus");
  }

  return {
    fieldErrors,
    input: { name, price_per_day: price, status: status as ResourceStatus },
  };
}

export async function createResourceAction(
  _previousState: ResourceFormState,
  formData: FormData,
): Promise<ResourceFormState> {
  const session = await getSession();

  const locale = resolveLocale(formData.get("locale"));

  if (!session) {
    redirect(loginPath(locale));
  }

  const t = await getTranslations({ locale, namespace: "Validation" });
  const n = await getTranslations({ locale, namespace: "Notifications" });

  const { fieldErrors, input } = await validateResource(locale, {
    name: formData.get("name"),
    price: formData.get("price_per_day"),
    status: formData.get("status") ?? "available",
  });

  if (Object.keys(fieldErrors).length > 0) {
    return {
      status: "error",
      message: t("fixFields"),
      fieldErrors,
    };
  }

  try {
    await createResource(session.token, input);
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
      message: n("resourceCreateFailed"),
      fieldErrors: {},
    };
  }

  revalidateResourceViews(locale);

  return {
    status: "success",
    message: n("resourceCreated"),
    fieldErrors: {},
  };
}

export async function updateResourceAction(
  locale: string,
  id: number,
  values: { name: string; price: string; status: string },
): Promise<ResourceActionResult> {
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

  const { fieldErrors, input } = await validateResource(resolvedLocale, values);

  if (Object.keys(fieldErrors).length > 0) {
    return {
      status: "error",
      message: t("fixFields"),
      fieldErrors,
    };
  }

  try {
    await updateResource(session.token, id, input);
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
      message: n("resourceUpdateFailed"),
      fieldErrors: {},
    };
  }

  revalidateResourceViews(resolvedLocale);

  return { status: "success", message: n("resourceUpdated"), fieldErrors: {} };
}

export async function deleteResourceAction(
  locale: string,
  id: number,
): Promise<ResourceActionResult> {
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
    await deleteResource(session.token, id);
  } catch (error) {
    if (error instanceof ApiError) {
      if (error.status === 401) {
        redirect(loginPath(resolvedLocale));
      }

      return { status: "error", message: error.message, fieldErrors: {} };
    }

    return {
      status: "error",
      message: n("resourceDeleteFailed"),
      fieldErrors: {},
    };
  }

  revalidateResourceViews(resolvedLocale);

  return { status: "success", message: n("resourceDeleted"), fieldErrors: {} };
}
