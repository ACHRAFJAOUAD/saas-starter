"use client";

import { useActionState, useEffect, useRef } from "react";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "react-toastify";

import { createClientAction } from "./actions";
import { initialClientFormState } from "./client-form-state";

const inputClass =
  "w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100";

function FieldError({ message }: { message?: string }) {
  if (!message) {
    return null;
  }

  return <p className="mt-1.5 text-xs text-red-600">{message}</p>;
}

export default function ClientForm() {
  const t = useTranslations("Clients");
  const c = useTranslations("Common");
  const n = useTranslations("Notifications");
  const locale = useLocale();

  const [state, formAction, isPending] = useActionState(
    createClientAction,
    initialClientFormState,
  );

  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.status === "success") {
      formRef.current?.reset();
      toast.success(state.message ?? n("clientCreated"));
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
            htmlFor="phone"
            className="mb-1.5 block text-sm font-medium text-slate-700"
          >
            {c("phone")}
          </label>

          <input
            id="phone"
            name="phone"
            type="tel"
            placeholder={t("phonePlaceholder")}
            className={inputClass}
          />

          <FieldError message={fieldErrors.phone} />
        </div>

        <div>
          <label
            htmlFor="email"
            className="mb-1.5 block text-sm font-medium text-slate-700"
          >
            {c("email")}
          </label>

          <input
            id="email"
            name="email"
            type="email"
            placeholder={t("emailPlaceholder")}
            className={inputClass}
          />

          <FieldError message={fieldErrors.email} />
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
