"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "react-toastify";

import { useModalClose } from "@/components/modal";
import PasswordInput from "@/components/password-input";
import { PLATFORM_ROLES, type PlatformRole } from "@/lib/permissions";
import { createPlatformMemberAction } from "./team-actions";
import { initialPlatformMemberFormState } from "./team-form-state";

const inputClass =
  "w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2.5 text-[14px] leading-5 text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary outline-none transition-colors";

const selectClass =
  "w-full cursor-pointer rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2.5 text-[14px] leading-5 text-light-on-surface outline-none transition-colors focus:border-light-primary focus:ring-1 focus:ring-light-primary";

const labelClass =
  "mb-1.5 block text-[12px] font-medium leading-4 text-light-on-surface-variant";

function FieldError({ message }: { message?: string }) {
  if (!message) {
    return null;
  }

  return (
    <p className="mt-1.5 text-[12px] leading-4 text-light-error">{message}</p>
  );
}

export default function PlatformMemberForm() {
  const t = useTranslations("PlatformTeam");
  const c = useTranslations("Common");
  const r = useTranslations("Roles");
  const n = useTranslations("Notifications");
  const locale = useLocale();

  const [state, formAction, isPending] = useActionState(
    createPlatformMemberAction,
    initialPlatformMemberFormState,
  );

  const formRef = useRef<HTMLFormElement>(null);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [role, setRole] = useState<PlatformRole>("staff");
  const closeModal = useModalClose();

  useEffect(() => {
    if (state.status === "success") {
      formRef.current?.reset();
      toast.success(state.message ?? n("platformMemberCreated"));
      closeModal();
    } else if (state.status === "error" && state.message) {
      toast.error(state.message);
    }
  }, [state, n, closeModal]);

  const fieldErrors = state.fieldErrors;

  function markTouched(field: string) {
    setTouched((prev) => (prev[field] ? prev : { ...prev, [field]: true }));
  }

  function errorFor(field: string): string | undefined {
    return touched[field] ? undefined : fieldErrors[field];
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
          <label htmlFor="member-name" className={labelClass}>
            {c("name")} <span className="text-light-error">*</span>
          </label>
          <input
            id="member-name"
            name="name"
            type="text"
            placeholder={t("namePlaceholder")}
            onChange={() => markTouched("name")}
            className={inputClass}
          />
          <FieldError message={errorFor("name")} />
        </div>

        <div>
          <label htmlFor="member-email" className={labelClass}>
            {c("email")} <span className="text-light-error">*</span>
          </label>
          <input
            id="member-email"
            name="email"
            type="email"
            placeholder={t("emailPlaceholder")}
            onChange={() => markTouched("email")}
            className={inputClass}
          />
          <FieldError message={errorFor("email")} />
        </div>

        <div>
          <label htmlFor="member-role" className={labelClass}>
            {t("role")} <span className="text-light-error">*</span>
          </label>
          <select
            id="member-role"
            name="role"
            value={role}
            onChange={(event) => {
              setRole(event.target.value as PlatformRole);
              markTouched("role");
            }}
            className={selectClass}
          >
            {PLATFORM_ROLES.map((value) => (
              <option key={value} value={value}>
                {r(value)}
              </option>
            ))}
          </select>
          <FieldError message={errorFor("role")} />
        </div>

        <div>
          <label htmlFor="member-password" className={labelClass}>
            {t("password")} <span className="text-light-error">*</span>
          </label>
          <PasswordInput
            id="member-password"
            name="password"
            placeholder={t("passwordPlaceholder")}
            onChange={() => markTouched("password")}
            inputClassName={inputClass}
          />
          <FieldError message={errorFor("password")} />
        </div>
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
