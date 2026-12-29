"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "react-toastify";

import { useModalClose } from "@/components/modal";
import PasswordInput from "@/components/password-input";
import PermissionPicker from "@/components/permission-picker";
import { ROLE_PERMISSIONS, type Permission } from "@/lib/permissions";
import type { UserRole } from "@/lib/users";
import { createStaffAction } from "./staff-actions";
import { initialStaffFormState } from "./staff-form-state";

const inputClass =
  "w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2.5 text-[14px] leading-5 text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary outline-none transition-colors";

const selectClass =
  "w-full cursor-pointer rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2.5 text-[14px] leading-5 text-light-on-surface outline-none transition-colors focus:border-light-primary focus:ring-1 focus:ring-light-primary";

const labelClass =
  "mb-1.5 block text-[12px] font-medium leading-4 text-light-on-surface-variant";

const ROLES: UserRole[] = ["admin", "manager", "staff"];

function FieldError({ message }: { message?: string }) {
  if (!message) {
    return null;
  }

  return (
    <p className="mt-1.5 text-[12px] leading-4 text-light-error">{message}</p>
  );
}

export default function StaffForm() {
  const t = useTranslations("Staff");
  const c = useTranslations("Common");
  const r = useTranslations("Roles");
  const n = useTranslations("Notifications");
  const locale = useLocale();

  const [state, formAction, isPending] = useActionState(
    createStaffAction,
    initialStaffFormState,
  );

  const formRef = useRef<HTMLFormElement>(null);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [role, setRole] = useState<UserRole>("staff");
  const [permissions, setPermissions] = useState<Permission[]>(
    ROLE_PERMISSIONS.staff,
  );
  const closeModal = useModalClose();

  useEffect(() => {
    if (state.status === "success") {
      formRef.current?.reset();
      toast.success(state.message ?? n("userCreated"));
      closeModal();
    } else if (state.status === "error" && state.message) {
      toast.error(state.message);
    }
  }, [state, n, closeModal]);

  const fieldErrors = state.fieldErrors;

  function markTouched(name: string) {
    setTouched((prev) => (prev[name] ? prev : { ...prev, [name]: true }));
  }

  // Hide a field's message as soon as the user edits it.
  function errorFor(name: string): string | undefined {
    return touched[name] ? undefined : fieldErrors[name];
  }

  return (
    <form
      ref={formRef}
      action={formAction}
      noValidate
      onSubmit={() => setTouched({})}
      className="space-y-4"
    >
      <input type="hidden" name="locale" value={locale} />

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className={labelClass}>
            {c("name")} <span className="text-light-error">*</span>
          </label>
          <input
            id="name"
            name="name"
            type="text"
            placeholder={t("namePlaceholder")}
            onChange={() => markTouched("name")}
            className={inputClass}
          />
          <FieldError message={errorFor("name")} />
        </div>

        <div>
          <label htmlFor="email" className={labelClass}>
            {c("email")} <span className="text-light-error">*</span>
          </label>
          <input
            id="email"
            name="email"
            type="email"
            placeholder={t("emailPlaceholder")}
            onChange={() => markTouched("email")}
            className={inputClass}
          />
          <FieldError message={errorFor("email")} />
        </div>

        <div>
          <label htmlFor="role" className={labelClass}>
            {t("role")} <span className="text-light-error">*</span>
          </label>
          <select
            id="role"
            name="role"
            value={role}
            onChange={(event) => {
              const next = event.target.value as UserRole;
              setRole(next);
              setPermissions(ROLE_PERMISSIONS[next]);
              markTouched("role");
            }}
            className={selectClass}
          >
            {ROLES.map((value) => (
              <option key={value} value={value}>
                {r(value)}
              </option>
            ))}
          </select>
          <FieldError message={errorFor("role")} />
        </div>

        <div>
          <label htmlFor="password" className={labelClass}>
            {t("password")} <span className="text-light-error">*</span>
          </label>
          <PasswordInput
            id="password"
            name="password"
            placeholder={t("passwordPlaceholder")}
            onChange={() => markTouched("password")}
            inputClassName={inputClass}
          />
          <FieldError message={errorFor("password")} />
        </div>
      </div>

      <div>
        <span className={labelClass}>{t("permissions")}</span>
        <p className="mb-2 text-[12px] leading-4 text-light-on-surface-variant">
          {role === "admin" ? t("adminFullAccess") : t("permissionsHint")}
        </p>
        <PermissionPicker
          value={permissions}
          onChange={setPermissions}
          disabled={role === "admin"}
        />
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="inline-flex cursor-pointer items-center justify-center gap-2 rounded bg-light-primary px-4 py-2 text-[14px] font-medium leading-5 text-light-on-primary transition-colors hover:bg-light-primary-container disabled:cursor-not-allowed disabled:opacity-60"
      >
        <span
          className="material-symbols-outlined text-[18px]"
          aria-hidden="true"
        >
          add
        </span>
        {isPending ? t("creating") : t("create")}
      </button>
    </form>
  );
}
