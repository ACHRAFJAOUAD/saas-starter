"use client";

import { useState, useTransition, type ChangeEvent } from "react";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "react-toastify";

import ConfirmDialog from "@/components/confirm-dialog";
import StatusBadge from "@/components/status-badge";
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
  canUpdate,
  canDelete,
  subject,
}: {
  bookingId: number;
  status: BookingStatus;
  canUpdate: boolean;
  canDelete: boolean;
  subject: string;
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
        return;
      }

      toast.success(result.message);
      setConfirming(false);
    });
  }

  return (
    <div className="flex items-center justify-end gap-2">
      {canUpdate ? (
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
      ) : (
        <StatusBadge status={status} />
      )}

      {canDelete && (
        <button
          type="button"
          onClick={() => setConfirming(true)}
          disabled={isPending}
          aria-label={c("delete")}
          title={c("delete")}
          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded border border-light-outline-variant text-light-on-surface-variant transition-colors hover:border-light-error hover:bg-light-error-container hover:text-light-on-error-container disabled:cursor-not-allowed disabled:opacity-60"
        >
          <span
            className="material-symbols-outlined text-[18px]"
            aria-hidden="true"
          >
            delete
          </span>
        </button>
      )}

      <ConfirmDialog
        open={confirming}
        onClose={() => setConfirming(false)}
        title={t("deleteTitle")}
        subject={subject}
        confirmLabel={c("delete")}
        pending={isPending}
        onConfirm={handleDelete}
      />
    </div>
  );
}
