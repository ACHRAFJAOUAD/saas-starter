"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";

import { routing } from "@/i18n/routing";
import { ApiError } from "@/lib/api";
import { ALL_PERMISSIONS, type Permission } from "@/lib/permissions";
import {
  createTeamMember,
  deleteTeamMember,
  updateTeamMember,
  type TeamMemberInput,
  type UserRole,
} from "@/lib/users";
import { getSession } from "@/lib/session";
import { firstFieldErrors } from "@/lib/validation";
import type { StaffFormState } from "./staff-form-state";

export type StaffActionResult = {
  status: "success" | "error";
  message: string;
  fieldErrors: Record<string, string>;
};

const ROLES: UserRole[] = ["admin", "manager", "staff"];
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

function revalidateStaffViews(locale: string): void {
  revalidatePath(`/${locale}/staff`);
}

function sanitizePermissions(value: unknown): Permission[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.filter(
    (item): item is Permission =>
      typeof item === "string" && (ALL_PERMISSIONS as string[]).includes(item),
  );
}

async function validateStaff(
  locale: string,
  values: {
    name: unknown;
    email: unknown;
    role: unknown;
    password: unknown;
    permissions: unknown;
  },
  passwordRequired: boolean,
): Promise<{
  fieldErrors: Record<string, string>;
  input: {
    name: string;
    email: string;
    role: string;
    password: string;
    permissions: Permission[];
  };
}> {
  const t = await getTranslations({ locale, namespace: "Validation" });

  const name = String(values.name ?? "").trim();
  const email = String(values.email ?? "").trim();
  const role = String(values.role ?? "").trim();
  const password = String(values.password ?? "");
  const permissions = sanitizePermissions(values.permissions);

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

  if (!ROLES.includes(role as UserRole)) {
    fieldErrors.role = t("chooseRole");
  }

  if (passwordRequired && password === "") {
    fieldErrors.password = t("enterPassword");
  } else if (password !== "" && password.length < PASSWORD_MIN) {
    fieldErrors.password = t("passwordMin");
  }

  return {
    fieldErrors,
    input: { name, email, role, password, permissions },
  };
}

export async function createStaffAction(
  _previousState: StaffFormState,
  formData: FormData,
): Promise<StaffFormState> {
  const session = await getSession();

  const locale = resolveLocale(formData.get("locale"));

  if (!session) {
    redirect(loginPath(locale));
  }

  const t = await getTranslations({ locale, namespace: "Validation" });
  const n = await getTranslations({ locale, namespace: "Notifications" });

  const { fieldErrors, input } = await validateStaff(
    locale,
    {
      name: formData.get("name"),
      email: formData.get("email"),
      role: formData.get("role"),
      password: formData.get("password"),
      permissions: formData.getAll("permissions"),
    },
    true,
  );

  if (Object.keys(fieldErrors).length > 0) {
    return { status: "error", message: t("fixFields"), fieldErrors };
  }

  // Disabled checkboxes are not submitted, so administrators (whose picker is
  // locked) always receive the full permission set.
  const permissions =
    input.role === "admin" ? ALL_PERMISSIONS : input.permissions;

  try {
    await createTeamMember(session.token, {
      ...(input as TeamMemberInput),
      permissions,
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

    return {
      status: "error",
      message: n("userCreateFailed"),
      fieldErrors: {},
    };
  }

  revalidateStaffViews(locale);

  return { status: "success", message: n("userCreated"), fieldErrors: {} };
}

export async function updateStaffAction(
  locale: string,
  id: number,
  values: {
    name: string;
    email: string;
    role: string;
    password: string;
    permissions: string[];
  },
): Promise<StaffActionResult> {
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

  const { fieldErrors, input } = await validateStaff(
    resolvedLocale,
    values,
    false,
  );

  if (Object.keys(fieldErrors).length > 0) {
    return { status: "error", message: t("fixFields"), fieldErrors };
  }

  const payload: Partial<TeamMemberInput> = {
    name: input.name,
    email: input.email,
    role: input.role as UserRole,
    permissions: input.role === "admin" ? ALL_PERMISSIONS : input.permissions,
  };

  // Only send a password when the admin actually typed a new one.
  if (input.password !== "") {
    payload.password = input.password;
  }

  try {
    await updateTeamMember(session.token, id, payload);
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
      message: n("userUpdateFailed"),
      fieldErrors: {},
    };
  }

  revalidateStaffViews(resolvedLocale);

  return { status: "success", message: n("userUpdated"), fieldErrors: {} };
}

export async function deleteStaffAction(
  locale: string,
  id: number,
): Promise<StaffActionResult> {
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
    await deleteTeamMember(session.token, id);
  } catch (error) {
    if (error instanceof ApiError) {
      if (error.status === 401) {
        redirect(loginPath(resolvedLocale));
      }

      return { status: "error", message: error.message, fieldErrors: {} };
    }

    return {
      status: "error",
      message: n("userDeleteFailed"),
      fieldErrors: {},
    };
  }

  revalidateStaffViews(resolvedLocale);

  return { status: "success", message: n("userDeleted"), fieldErrors: {} };
}
