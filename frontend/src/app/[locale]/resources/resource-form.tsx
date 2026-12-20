"use client";

import { useActionState, useEffect, useRef } from "react";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "react-toastify";

import { createResourceAction } from "./actions";
import { initialResourceFormState } from "./resource-form-state";

const inputClass =
  "w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2.5 text-[14px] leading-5 text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary outline-none transition-colors";

function FieldError({ message }: { message?: string }) {
  if (!message) {
    return null;
  }

  return (
    <p className="mt-1.5 text-[12px] leading-4 text-light-error">{message}</p>
  );
}

export default function ResourceForm() {
  const t = useTranslations("Resources");
  const c = useTranslations("Common");
  const s = useTranslations("Status");
  const n = useTranslations("Notifications");
  const locale = useLocale();

  const [state, formAction, isPending] = useActionState(
    createResourceAction,
    initialResourceFormState,
  );

  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.status === "success") {
      formRef.current?.reset();
      toast.success(state.message ?? n("resourceCreated"));
    } else if (state.status === "error" && state.message) {
      toast.error(state.message);
    }
  }, [state, n]);

  const fieldErrors = state.fieldErrors;

  return (
    <form ref={formRef} action={formAction} className="space-y-4">
      <input type="hidden" name="locale" value={locale} />

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label
            htmlFor="name"
            className="mb-1.5 block text-[12px] font-medium leading-4 text-light-on-surface-variant"
          >
            {c("name")} <span className="text-light-error">*</span>
          </label>

          <input
            id="name"
            name="name"
            type="text"
            placeholder={t("namePlaceholder")}
            className={inputClass}
          />

          <FieldError message={fieldErrors.name} />
        </div>

        <div>
          <label
            htmlFor="price_per_day"
            className="mb-1.5 block text-[12px] font-medium leading-4 text-light-on-surface-variant"
          >
            {t("pricePerDay")} <span className="text-light-error">*</span>
          </label>

          <input
            id="price_per_day"
            name="price_per_day"
            type="number"
            min="0"
            step="0.01"
            placeholder={t("pricePlaceholder")}
            className={inputClass}
          />

          <FieldError message={fieldErrors.price_per_day} />
        </div>

        <div>
          <label
            htmlFor="status"
            className="mb-1.5 block text-[12px] font-medium leading-4 text-light-on-surface-variant"
          >
            {c("status")}
          </label>

          <select
            id="status"
            name="status"
            defaultValue="available"
            className={inputClass}
          >
            <option value="available">{s("available")}</option>
            <option value="maintenance">{s("maintenance")}</option>
          </select>

          <FieldError message={fieldErrors.status} />
        </div>
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded bg-light-primary text-light-on-primary text-[14px] font-medium leading-5 hover:bg-light-primary-container transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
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
