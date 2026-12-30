"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "react-toastify";

import { useModalClose } from "@/components/modal";
import PasswordInput from "@/components/password-input";
import {
  PLATFORM_LOCALES,
  PLATFORM_LOCALE_LABELS,
} from "@/lib/platform-options";
import type { PlatformLocale } from "@/lib/platform";
import { createTenantAction } from "./tenant-actions";
import { initialTenantFormState } from "./tenant-form-state";

const inputClass =
  "w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2.5 text-[14px] leading-5 text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary outline-none transition-colors";

const selectClass =
  "w-full cursor-pointer rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2.5 text-[14px] leading-5 text-light-on-surface outline-none transition-colors focus:border-light-primary focus:ring-1 focus:ring-light-primary";

const labelClass =
  "mb-1.5 block text-[12px] font-medium leading-4 text-light-on-surface-variant";

function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-");
}

function FieldError({ message }: { message?: string }) {
  if (!message) {
    return null;
  }

  return (
    <p className="mt-1.5 text-[12px] leading-4 text-light-error">{message}</p>
  );
}

export default function TenantForm() {
  const t = useTranslations("Tenants");
  const n = useTranslations("Notifications");
  const locale = useLocale();

  const [state, formAction, isPending] = useActionState(
    createTenantAction,
    initialTenantFormState,
  );

  const formRef = useRef<HTMLFormElement>(null);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugEdited, setSlugEdited] = useState(false);
  const [tenantLocale, setTenantLocale] = useState<PlatformLocale>("fr");
  const closeModal = useModalClose();

  useEffect(() => {
    if (state.status === "success") {
      formRef.current?.reset();
      toast.success(state.message ?? n("tenantCreated"));
      closeModal();
    } else if (state.status === "error" && state.message) {
      toast.error(state.message);
    }
  }, [state, n, closeModal]);

  const fieldErrors = state.fieldErrors;

  function markTouched(field: string) {
    setTouched((prev) => (prev[field] ? prev : { ...prev, [field]: true }));
  }

  // Hide a field's message as soon as the user edits it.
  function errorFor(field: string): string | undefined {
    return touched[field] ? undefined : fieldErrors[field];
  }

  function handleNameChange(value: string) {
    setName(value);
    markTouched("name");

    // Keep the slug in sync with the name until the user customises it.
    if (!slugEdited) {
      setSlug(slugify(value));
    }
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
          <label htmlFor="tenant-name" className={labelClass}>
            {t("name")} <span className="text-light-error">*</span>
          </label>
          <input
            id="tenant-name"
            name="name"
            type="text"
            value={name}
            onChange={(event) => handleNameChange(event.target.value)}
            placeholder={t("namePlaceholder")}
            className={inputClass}
          />
          <FieldError message={errorFor("name")} />
        </div>

        <div>
          <label htmlFor="tenant-slug" className={labelClass}>
            {t("slug")} <span className="text-light-error">*</span>
          </label>
          <input
            id="tenant-slug"
            name="slug"
            type="text"
            value={slug}
            onChange={(event) => {
              setSlug(event.target.value);
              setSlugEdited(true);
              markTouched("slug");
            }}
            placeholder={t("slugPlaceholder")}
            className={`${inputClass} font-mono`}
          />
          <FieldError message={errorFor("slug")} />
        </div>
      </div>

      <div>
        <label htmlFor="tenant-locale" className={labelClass}>
          {t("locale")} <span className="text-light-error">*</span>
        </label>
        <select
          id="tenant-locale"
          name="locale_target"
          value={tenantLocale}
          onChange={(event) =>
            setTenantLocale(event.target.value as PlatformLocale)
          }
          className={selectClass}
        >
          {PLATFORM_LOCALES.map((value) => (
            <option key={value} value={value}>
              {t(PLATFORM_LOCALE_LABELS[value])}
            </option>
          ))}
        </select>
        <FieldError message={errorFor("locale")} />
      </div>

      {/* First administrator */}
      <div className="border-t border-light-outline-variant pt-4">
        <h3 className="text-[13px] font-semibold leading-5 text-light-on-surface">
          {t("adminSection")}
        </h3>
        <p className="mb-3 mt-0.5 text-[12px] leading-4 text-light-on-surface-variant">
          {t("adminHint")}
        </p>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="tenant-admin-name" className={labelClass}>
              {t("adminName")}
            </label>
            <input
              id="tenant-admin-name"
              name="admin_name"
              type="text"
              placeholder={t("adminNamePlaceholder")}
              onChange={() => markTouched("admin_name")}
              className={inputClass}
            />
            <FieldError message={errorFor("admin_name")} />
          </div>

          <div>
            <label htmlFor="tenant-admin-email" className={labelClass}>
              {t("adminEmail")}
            </label>
            <input
              id="tenant-admin-email"
              name="admin_email"
              type="email"
              placeholder={t("adminEmailPlaceholder")}
              onChange={() => markTouched("admin_email")}
              className={inputClass}
            />
            <FieldError message={errorFor("admin_email")} />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="tenant-admin-password" className={labelClass}>
              {t("adminPassword")}
            </label>
            <PasswordInput
              id="tenant-admin-password"
              name="admin_password"
              placeholder={t("adminPasswordPlaceholder")}
              onChange={() => markTouched("admin_password")}
              inputClassName={inputClass}
            />
            <FieldError message={errorFor("admin_password")} />
          </div>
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
