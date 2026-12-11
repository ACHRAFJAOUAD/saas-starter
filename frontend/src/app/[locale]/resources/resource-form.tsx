"use client";

import { useActionState, useEffect, useRef } from "react";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "react-toastify";

import { createResourceAction } from "./actions";
import { initialResourceFormState } from "./resource-form-state";

const inputClass =
  "w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100";

function FieldError({ message }: { message?: string }) {
  if (!message) {
    return null;
  }

  return <p className="mt-1.5 text-xs text-red-600">{message}</p>;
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
            className="mb-1.5 block text-sm font-medium text-slate-700"
          >
            {c("name")} <span className="text-red-500">*</span>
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
            className="mb-1.5 block text-sm font-medium text-slate-700"
          >
            {t("pricePerDay")} <span className="text-red-500">*</span>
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
            className="mb-1.5 block text-sm font-medium text-slate-700"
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
        className="inline-flex cursor-pointer items-center rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isPending ? t("creating") : t("create")}
      </button>
    </form>
  );
}
