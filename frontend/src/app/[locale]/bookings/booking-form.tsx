"use client";

import { useActionState, useEffect, useRef } from "react";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "react-toastify";

import type { Client } from "@/lib/clients";
import type { Resource } from "@/lib/resources";
import { createBookingAction } from "./actions";
import { initialBookingFormState } from "./booking-form-state";

const inputClass =
  "w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100";

function FieldError({ message }: { message?: string }) {
  if (!message) {
    return null;
  }

  return <p className="mt-1.5 text-xs text-red-600">{message}</p>;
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
            className="mb-1.5 block text-sm font-medium text-slate-700"
          >
            {t("resource")} <span className="text-red-500">*</span>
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
            className="mb-1.5 block text-sm font-medium text-slate-700"
          >
            {t("client")} <span className="text-red-500">*</span>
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
            className="mb-1.5 block text-sm font-medium text-slate-700"
          >
            {t("startDate")} <span className="text-red-500">*</span>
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
            className="mb-1.5 block text-sm font-medium text-slate-700"
          >
            {t("endDate")} <span className="text-red-500">*</span>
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
          className="mb-1.5 block text-sm font-medium text-slate-700"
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
        <p className="text-xs text-amber-600">{t("missingData")}</p>
      )}

      <button
        type="submit"
        disabled={isPending || missingData}
        className="inline-flex items-center rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isPending ? t("creating") : t("create")}
      </button>
    </form>
  );
}
