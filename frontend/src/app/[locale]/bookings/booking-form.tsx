"use client";

import { useActionState, useEffect, useRef } from "react";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "react-toastify";

import type { Client } from "@/lib/clients";
import type { Resource } from "@/lib/resources";
import { createBookingAction } from "./actions";
import { initialBookingFormState } from "./booking-form-state";

const inputClass =
  "w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2.5 text-[14px] leading-5 text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary outline-none transition-colors";

function FieldError({ message }: { message?: string }) {
  if (!message) {
    return null;
  }

  return <p className="mt-1.5 text-[12px] leading-4 text-light-error">{message}</p>;
}

type BookingFormProps = {
  resources: Resource[];
  clients: Client[];
  today: string;
};

export default function BookingForm({
  resources,
  clients,
  today,
}: BookingFormProps) {
  const t = useTranslations("Bookings");
  const c = useTranslations("Common");
  const notifications = useTranslations("Notifications");
  const locale = useLocale();

  const [state, formAction, isPending] = useActionState(
    createBookingAction,
    initialBookingFormState,
  );

  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.status === "success") {
      formRef.current?.reset();
      toast.success(state.message ?? notifications("bookingCreated"));
    } else if (state.status === "error" && state.message) {
      toast.error(state.message);
    }
  }, [state, notifications]);

  const missingData = resources.length === 0 || clients.length === 0;
  const fieldErrors = state.fieldErrors;

  return (
    <form ref={formRef} action={formAction} className="space-y-4">
      <input type="hidden" name="locale" value={locale} />

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="resource_id"
            className="mb-1.5 block text-[12px] font-medium leading-4 text-light-on-surface-variant"
          >
            {t("resource")} <span className="text-light-error">*</span>
          </label>

          <select
            id="resource_id"
            name="resource_id"
            defaultValue=""
            className={inputClass}
          >
            <option value="">{t("selectResource")}</option>

            {resources.map((resource) => (
              <option
                key={resource.id}
                value={resource.id}
                disabled={resource.status !== "available"}
              >
                {resource.name}
                {resource.status !== "available" ? ` ${c("unavailable")}` : ""}
              </option>
            ))}
          </select>

          <FieldError message={fieldErrors.resource_id} />
        </div>

        <div>
          <label
            htmlFor="client_id"
            className="mb-1.5 block text-[12px] font-medium leading-4 text-light-on-surface-variant"
          >
            {t("client")} <span className="text-light-error">*</span>
          </label>

          <select
            id="client_id"
            name="client_id"
            defaultValue=""
            className={inputClass}
          >
            <option value="">{t("selectClient")}</option>

            {clients.map((client) => (
              <option key={client.id} value={client.id}>
                {client.name}
              </option>
            ))}
          </select>

          <FieldError message={fieldErrors.client_id} />
        </div>

        <div>
          <label
            htmlFor="start_date"
            className="mb-1.5 block text-[12px] font-medium leading-4 text-light-on-surface-variant"
          >
            {t("startDate")} <span className="text-light-error">*</span>
          </label>

          <input
            id="start_date"
            name="start_date"
            type="date"
            min={today}
            className={inputClass}
          />

          <FieldError message={fieldErrors.start_date} />
        </div>

        <div>
          <label
            htmlFor="end_date"
            className="mb-1.5 block text-[12px] font-medium leading-4 text-light-on-surface-variant"
          >
            {t("endDate")} <span className="text-light-error">*</span>
          </label>

          <input
            id="end_date"
            name="end_date"
            type="date"
            min={today}
            className={inputClass}
          />

          <FieldError message={fieldErrors.end_date} />
        </div>
      </div>

      <div>
        <label
          htmlFor="notes"
          className="mb-1.5 block text-[12px] font-medium leading-4 text-light-on-surface-variant"
        >
          {t("notes")}
        </label>

        <textarea
          id="notes"
          name="notes"
          rows={2}
          className={inputClass}
          placeholder={t("notesPlaceholder")}
        />

        <FieldError message={fieldErrors.notes} />
      </div>

      {missingData && (
        <p className="text-[12px] leading-4 text-accent">{t("missingData")}</p>
      )}

      <button
        type="submit"
        disabled={isPending || missingData}
        className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded bg-light-primary text-light-on-primary text-[14px] font-medium leading-5 hover:bg-light-primary-container transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
      >
        <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
          add
        </span>
        {isPending ? t("creating") : t("create")}
      </button>
    </form>
  );
}