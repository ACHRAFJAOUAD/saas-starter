"use client";

import { useCallback, useState, useTransition } from "react";
import type { FormEvent } from "react";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "react-toastify";

import Modal, { useModalClose } from "@/components/modal";
import PasswordInput from "@/components/password-input";
import {
  PLATFORM_LOCALES,
  PLATFORM_LOCALE_LABELS,
} from "@/lib/platform-options";
import type { PlatformLocale, PlatformTenant } from "@/lib/platform";
import { createTenantAdminAction, updateTenantAction } from "./tenant-actions";

const inputClass =
  "w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2.5 text-[14px] leading-5 text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary outline-none transition-colors";

const selectClass =
  "w-full cursor-pointer rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2.5 text-[14px] leading-5 text-light-on-surface outline-none transition-colors focus:border-light-primary focus:ring-1 focus:ring-light-primary";

const labelClass =
  "mb-1.5 block text-[12px] font-medium leading-4 text-light-on-surface-variant";

const triggerClass =
  "inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface transition-colors hover:bg-light-surface-container-low disabled:cursor-not-allowed disabled:opacity-60";

const ghostButtonClass =
  "cursor-pointer rounded border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2 text-[13px] font-medium leading-5 text-light-on-surface transition-colors hover:bg-light-surface-container-low disabled:cursor-not-allowed disabled:opacity-60";

const saveButtonClass =
  "inline-flex cursor-pointer items-center justify-center gap-2 rounded bg-light-primary px-4 py-2 text-[13px] font-medium leading-5 text-light-on-primary transition-colors hover:bg-light-primary-container disabled:cursor-not-allowed disabled:opacity-60";

function FieldError({ message }: { message?: string }) {
  if (!message) {
    return null;
  }

  return (
    <p className="mt-1.5 text-[12px] leading-4 text-light-error">{message}</p>
  );
}

function TenantEditForm({ tenant }: { tenant: PlatformTenant }) {
  const c = useTranslations("Common");
  const t = useTranslations("Tenants");
  const locale = useLocale();
  const closeModal = useModalClose();

  const [isPending, startTransition] = useTransition();
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const [name, setName] = useState(tenant.name);
  const [slug, setSlug] = useState(tenant.slug);
  const [tenantLocale, setTenantLocale] = useState<PlatformLocale>(
    tenant.locale,
  );

  // A workspace created without an administrator can have one added here.
  const needsAdmin = !tenant.has_admin;
  const [adminName, setAdminName] = useState("");
  const [adminEmail, setAdminEmail] = useState("");
  const [adminPassword, setAdminPassword] = useState("");

  function clearError(field: string) {
    setFieldErrors((prev) => {
      if (!prev[field]) {
        return prev;
      }

      const next = { ...prev };
      delete next[field];
      return next;
    });
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    startTransition(async () => {
      const result = await updateTenantAction(locale, tenant.id, {
        name,
        slug,
        locale: tenantLocale,
      });

      if (result.status === "error") {
        setFieldErrors(result.fieldErrors);
        toast.error(result.message);
        return;
      }

      // When the workspace still has no administrator, create one if the user
      // filled in an email in the section below.
      if (needsAdmin && adminEmail.trim() !== "") {
        const adminResult = await createTenantAdminAction(locale, tenant.id, {
          name: adminName,
          email: adminEmail,
          password: adminPassword,
        });

        if (adminResult.status === "error") {
          setFieldErrors(adminResult.fieldErrors);
          toast.error(adminResult.message);
          return;
        }

        toast.success(adminResult.message);
        closeModal();
        return;
      }

      toast.success(result.message);
      closeModal();
    });
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor={`tenant-name-${tenant.id}`} className={labelClass}>
            {t("name")} <span className="text-light-error">*</span>
          </label>
          <input
            id={`tenant-name-${tenant.id}`}
            type="text"
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              clearError("name");
            }}
            placeholder={t("namePlaceholder")}
            className={inputClass}
          />
          <FieldError message={fieldErrors.name} />
        </div>

        <div>
          <label htmlFor={`tenant-slug-${tenant.id}`} className={labelClass}>
            {t("slug")} <span className="text-light-error">*</span>
          </label>
          <input
            id={`tenant-slug-${tenant.id}`}
            type="text"
            value={slug}
            onChange={(event) => {
              setSlug(event.target.value);
              clearError("slug");
            }}
            placeholder={t("slugPlaceholder")}
            className={`${inputClass} font-mono`}
          />
          <FieldError message={fieldErrors.slug} />
        </div>
      </div>

      <div>
        <label htmlFor={`tenant-locale-${tenant.id}`} className={labelClass}>
          {t("locale")} <span className="text-light-error">*</span>
        </label>
        <select
          id={`tenant-locale-${tenant.id}`}
          value={tenantLocale}
          onChange={(event) => {
            setTenantLocale(event.target.value as PlatformLocale);
            clearError("locale");
          }}
          className={selectClass}
        >
          {PLATFORM_LOCALES.map((value) => (
            <option key={value} value={value}>
              {t(PLATFORM_LOCALE_LABELS[value])}
            </option>
          ))}
        </select>
        <FieldError message={fieldErrors.locale} />
      </div>

      {needsAdmin && (
        <div className="border-t border-light-outline-variant pt-4">
          <h3 className="text-[13px] font-semibold leading-5 text-light-on-surface">
            {t("adminSection")}
          </h3>
          <p className="mb-3 mt-0.5 text-[12px] leading-4 text-light-on-surface-variant">
            {t("adminMissing")}
          </p>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor={`tenant-admin-name-${tenant.id}`}
                className={labelClass}
              >
                {t("adminName")}
              </label>
              <input
                id={`tenant-admin-name-${tenant.id}`}
                type="text"
                value={adminName}
                onChange={(event) => {
                  setAdminName(event.target.value);
                  clearError("admin_name");
                }}
                placeholder={t("adminNamePlaceholder")}
                className={inputClass}
              />
              <FieldError message={fieldErrors.admin_name} />
            </div>

            <div>
              <label
                htmlFor={`tenant-admin-email-${tenant.id}`}
                className={labelClass}
              >
                {t("adminEmail")}
              </label>
              <input
                id={`tenant-admin-email-${tenant.id}`}
                type="email"
                value={adminEmail}
                onChange={(event) => {
                  setAdminEmail(event.target.value);
                  clearError("admin_email");
                }}
                placeholder={t("adminEmailPlaceholder")}
                className={inputClass}
              />
              <FieldError message={fieldErrors.admin_email} />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor={`tenant-admin-password-${tenant.id}`}
                className={labelClass}
              >
                {t("adminPassword")}
              </label>
              <PasswordInput
                id={`tenant-admin-password-${tenant.id}`}
                name={`tenant-admin-password-${tenant.id}`}
                value={adminPassword}
                onChange={(value) => {
                  setAdminPassword(value);
                  clearError("admin_password");
                }}
                placeholder={t("adminPasswordPlaceholder")}
                inputClassName={inputClass}
              />
              <FieldError message={fieldErrors.admin_password} />
            </div>
          </div>
        </div>
      )}

      <div className="flex items-center justify-end gap-2 pt-1">
        <button
          type="button"
          onClick={closeModal}
          disabled={isPending}
          className={ghostButtonClass}
        >
          {c("cancel")}
        </button>

        <button type="submit" disabled={isPending} className={saveButtonClass}>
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

export default function TenantEditDialog({
  tenant,
}: {
  tenant: PlatformTenant;
}) {
  const c = useTranslations("Common");
  const t = useTranslations("Tenants");
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={c("edit")}
        title={c("edit")}
        className={triggerClass}
      >
        <span
          className="material-symbols-outlined text-[18px]"
          aria-hidden="true"
        >
          edit
        </span>
      </button>

      <Modal open={open} onClose={close} title={t("editTitle")}>
        <TenantEditForm tenant={tenant} />
      </Modal>
    </>
  );
}
