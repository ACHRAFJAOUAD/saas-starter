"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "react-toastify";

import { useModalClose } from "@/components/modal";
import { createClientAction } from "./actions";
import { initialClientFormState } from "./client-form-state";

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
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const closeModal = useModalClose();

  useEffect(() => {
    if (state.status === "success") {
      formRef.current?.reset();
      toast.success(state.message ?? n("clientCreated"));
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

      <div className="grid gap-4">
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
            onChange={() => markTouched("name")}
            className={inputClass}
          />

          <FieldError message={errorFor("name")} />
        </div>

        <div>
          <label
            htmlFor="phone"
            className="mb-1.5 block text-[12px] font-medium leading-4 text-light-on-surface-variant"
          >
            {c("phone")}
          </label>

          <input
            id="phone"
            name="phone"
            type="tel"
            placeholder={t("phonePlaceholder")}
            onChange={() => markTouched("phone")}
            className={inputClass}
          />

          <FieldError message={errorFor("phone")} />
        </div>

        <div>
          <label
            htmlFor="email"
            className="mb-1.5 block text-[12px] font-medium leading-4 text-light-on-surface-variant"
          >
            {c("email")}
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
