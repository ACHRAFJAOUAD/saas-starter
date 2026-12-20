"use client";

import { useState, useTransition, type ChangeEvent } from "react";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "react-toastify";

import type { BookingStatus } from "@/lib/bookings";
import { deleteBookingAction, updateBookingStatusAction } from "./actions";

const STATUS_OPTIONS: BookingStatus[] = [
  "pending",
  "confirmed",
  "cancelled",
  "completed",
];

export default function BookingRowActions({
  bookingId,
  status,
}: {
  bookingId: number;
  status: BookingStatus;
}) {
  const t = useTranslations("Bookings");
  const c = useTranslations("Common");
  const statusLabels = useTranslations("Status");
  const locale = useLocale();

  const [isPending, startTransition] = useTransition();
  const [confirming, setConfirming] = useState(false);

  function handleStatusChange(event: ChangeEvent<HTMLSelectElement>) {
    const next = event.target.value as BookingStatus;

    if (next === status) {
      return;
    }

    startTransition(async () => {
      const result = await updateBookingStatusAction(locale, bookingId, next);

      if (result.status === "error") {
        toast.error(result.message);
      } else {
        toast.success(result.message);
      }
    });
  }

  function handleDelete() {
    startTransition(async () => {
      const result = await deleteBookingAction(locale, bookingId);

      if (result.status === "error") {
        toast.error(result.message);
        setConfirming(false);
      } else {
        toast.success(result.message);
      }
    });
  }

  return (
    <div className="flex items-center justify-end gap-2">
      <select
        value={status}
        onChange={handleStatusChange}
        disabled={isPending}
        aria-label={t("changeStatus")}
        className="cursor-pointer rounded border border-light-outline-variant bg-light-surface-container-lowest px-2.5 py-1.5 text-[12px] font-medium leading-4 text-light-on-surface outline-none transition-colors focus:border-light-primary focus:ring-1 focus:ring-light-primary disabled:cursor-not-allowed disabled:opacity-60"
      >
        {STATUS_OPTIONS.map((option) => (
          <option key={option} value={option}>
            {statusLabels(option)}
          </option>
        ))}
      </select>

      {confirming ? (
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleDelete}
            disabled={isPending}
            className="cursor-pointer rounded bg-light-error-container px-2.5 py-1.5 text-[12px] font-semibold leading-4 text-light-on-error-container transition-colors hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isPending ? c("deleting") : c("confirm")}
          </button>

          <button
            type="button"
            onClick={() => setConfirming(false)}
            disabled={isPending}
            className="cursor-pointer rounded border border-light-outline-variant px-2.5 py-1.5 text-[12px] font-medium leading-4 text-light-on-surface transition-colors hover:bg-light-surface-container-low disabled:cursor-not-allowed disabled:opacity-60"
          >
            {c("cancel")}
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setConfirming(true)}
          disabled={isPending}
          className="cursor-pointer rounded border border-light-outline-variant px-2.5 py-1.5 text-[12px] font-medium leading-4 text-light-on-surface-variant transition-colors hover:border-light-error hover:bg-light-error-container hover:text-light-on-error-container disabled:cursor-not-allowed disabled:opacity-60"
        >
          {c("delete")}
        </button>
      )}
    </div>
  );
}
