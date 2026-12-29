"use client";

import { useActionState, useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "react-toastify";

import type { Profile } from "@/lib/profile";
import { updateProfileAction } from "./profile-actions";
import { initialProfileFormState } from "./profile-form-state";

const inputClass =
  "w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2.5 text-[14px] leading-5 text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary outline-none transition-colors";

const readOnlyClass =
  "w-full cursor-not-allowed pointer-events-none rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2.5 pe-10 text-[14px] leading-5 text-light-on-surface-variant outline-none";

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

export default function ProfileForm({ profile }: { profile: Profile }) {
  const t = useTranslations("Profile");
  const c = useTranslations("Common");
  const r = useTranslations("Roles");
  const locale = useLocale();

  const [state, formAction, isPending] = useActionState(
    updateProfileAction,
    initialProfileFormState,
  );

  const [name, setName] = useState(profile.name);
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (state.status === "success" && state.message) {
      toast.success(state.message);
    } else if (state.status === "error" && state.message) {
      toast.error(state.message);
    }
  }, [state]);

  const dirty = name.trim() !== profile.name;

  function markTouched(field: string) {
    setTouched((prev) => (prev[field] ? prev : { ...prev, [field]: true }));
  }

  // Hide a field's message as soon as the user edits it.
  function errorFor(field: string): string | undefined {
    return touched[field] ? undefined : state.fieldErrors[field];
  }

  return (
    <form
      action={formAction}
      noValidate
      onSubmit={() => setTouched({})}
      className="space-y-4"
    >
      <input type="hidden" name="locale" value={locale} />

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="profile-name" className={labelClass}>
            {t("name")} <span className="text-light-error">*</span>
          </label>
          <input
            id="profile-name"
            name="name"
            type="text"
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              markTouched("name");
            }}
            placeholder={t("namePlaceholder")}
            className={inputClass}
          />
          <FieldError message={errorFor("name")} />
        </div>

        <div>
          <label htmlFor="profile-email" className={labelClass}>
            {t("email")}
          </label>
          <div className="relative">
            <input
              id="profile-email"
              type="email"
              value={profile.email}
              readOnly
              tabIndex={-1}
              aria-describedby="profile-email-hint"
              className={readOnlyClass}
            />
            <span
              className="material-symbols-outlined pointer-events-none absolute end-2.5 top-1/2 -translate-y-1/2 text-[18px] text-light-on-surface-variant"
              aria-hidden="true"
            >
              lock
            </span>
          </div>
          <p
            id="profile-email-hint"
            className="mt-1.5 text-[12px] leading-4 text-light-on-surface-variant"
          >
            {t("emailLocked")}
          </p>
        </div>
      </div>

      <div>
        <span className={`${labelClass} mb-0`}>{t("role")}</span>
        <span className="mt-1.5 inline-flex items-center rounded-full border border-light-outline-variant bg-light-surface-container-low px-2.5 py-0.5 text-[11px] font-medium leading-[14px] text-light-on-surface-variant capitalize">
          {r(profile.role)}
        </span>
      </div>

      <div className="flex items-center justify-end pt-1">
        <button
          type="submit"
          disabled={isPending || !dirty}
          className="inline-flex cursor-pointer items-center justify-center gap-2 rounded bg-light-primary px-4 py-2 text-[13px] font-medium leading-5 text-light-on-primary transition-colors hover:bg-light-primary-container disabled:cursor-not-allowed disabled:opacity-60"
        >
          <span
            className="material-symbols-outlined text-[18px]"
            aria-hidden="true"
          >
            check
          </span>
          {isPending ? c("saving") : c("save")}
        </button>
      </div>
    </form>
  );
}
