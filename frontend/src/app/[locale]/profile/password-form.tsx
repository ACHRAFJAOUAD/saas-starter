"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "react-toastify";

import PasswordInput from "@/components/password-input";
import { updatePasswordAction } from "./profile-actions";
import { initialPasswordFormState } from "./profile-form-state";

const inputClass =
  "w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2.5 text-[14px] leading-5 text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary outline-none transition-colors";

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

export default function PasswordForm() {
  const t = useTranslations("Profile");
  const locale = useLocale();

  const [state, formAction, isPending] = useActionState(
    updatePasswordAction,
    initialPasswordFormState,
  );

  const formRef = useRef<HTMLFormElement>(null);
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (state.status === "success") {
      formRef.current?.reset();

      if (state.message) {
        toast.success(state.message);
      }
    } else if (state.status === "error" && state.message) {
      toast.error(state.message);
    }
  }, [state]);

  // Hide a field's message as soon as the user edits it.
  function errorFor(field: string): string | undefined {
    return touched[field] ? undefined : state.fieldErrors[field];
  }

  function markTouched(field: string) {
    setTouched((prev) => (prev[field] ? prev : { ...prev, [field]: true }));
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

      <div>
        <label htmlFor="current-password" className={labelClass}>
          {t("currentPassword")} <span className="text-light-error">*</span>
        </label>
        <PasswordInput
          id="current-password"
          name="current_password"
          autoComplete="current-password"
          placeholder={t("currentPlaceholder")}
          onChange={() => markTouched("current_password")}
          inputClassName={inputClass}
        />
        <FieldError message={errorFor("current_password")} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="new-password" className={labelClass}>
            {t("newPassword")} <span className="text-light-error">*</span>
          </label>
          <PasswordInput
            id="new-password"
            name="password"
            placeholder={t("newPlaceholder")}
            onChange={() => markTouched("password")}
            inputClassName={inputClass}
          />
          <FieldError message={errorFor("password")} />
        </div>

        <div>
          <label htmlFor="confirm-password" className={labelClass}>
            {t("confirmPassword")} <span className="text-light-error">*</span>
          </label>
          <PasswordInput
            id="confirm-password"
            name="password_confirmation"
            placeholder={t("confirmPlaceholder")}
            onChange={() => markTouched("password_confirmation")}
            inputClassName={inputClass}
          />
          <FieldError message={errorFor("password_confirmation")} />
        </div>
      </div>

      <div className="flex items-center justify-end pt-1">
        <button
          type="submit"
          disabled={isPending}
          className="inline-flex cursor-pointer items-center justify-center gap-2 rounded bg-light-primary px-4 py-2 text-[13px] font-medium leading-5 text-light-on-primary transition-colors hover:bg-light-primary-container disabled:cursor-not-allowed disabled:opacity-60"
        >
          <span
            className="material-symbols-outlined text-[18px]"
            aria-hidden="true"
          >
            lock_reset
          </span>
          {isPending ? t("updating") : t("updatePassword")}
        </button>
      </div>
    </form>
  );
}
