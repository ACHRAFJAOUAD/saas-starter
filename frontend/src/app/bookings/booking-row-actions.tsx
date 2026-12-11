"use client";

import { useState, useTransition, type ChangeEvent } from "react";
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
  const [isPending, startTransition] = useTransition();
  const [confirming, setConfirming] = useState(false);

  function handleStatusChange(event: ChangeEvent<HTMLSelectElement>) {
    const next = event.target.value as BookingStatus;

    if (next === status) {
      return;
    }

    startTransition(async () => {
      const result = await updateBookingStatusAction(bookingId, next);

      if (result.status === "error") {
        toast.error(result.message);
      } else {
        toast.success(result.message);
      }
    });
  }

  function handleDelete() {
    startTransition(async () => {
      const result = await deleteBookingAction(bookingId);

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
        aria-label="Change booking status"
        className="cursor-pointer rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium capitalize text-slate-700 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {STATUS_OPTIONS.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>

      {confirming ? (
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleDelete}
            disabled={isPending}
            className="cursor-pointer rounded-lg bg-red-600 px-2.5 py-1.5 text-xs font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isPending ? "Deleting..." : "Confirm"}
          </button>

          <button
            type="button"
            onClick={() => setConfirming(false)}
            disabled={isPending}
            className="cursor-pointer rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            Cancel
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setConfirming(true)}
          disabled={isPending}
          className="cursor-pointer rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:border-red-300 hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-60"
        >
          Delete
        </button>
      )}
    </div>
  );
}
