"use client";

import { useLocale, useTranslations } from "next-intl";

import type { BookingRecord, BookingStatus } from "@/lib/bookings";

const chipStyles: Record<BookingStatus, string> = {
  pending: "border-l-amber-400 bg-amber-50 text-amber-800",
  confirmed: "border-l-emerald-400 bg-emerald-50 text-emerald-800",
  cancelled: "border-l-red-400 bg-red-50 text-red-700",
  completed: "border-l-slate-400 bg-slate-100 text-slate-600",
};

function parseMonth(month: string): { year: number; monthIndex: number } {
  const [year, monthValue] = month.split("-").map(Number);

  return { year, monthIndex: (monthValue ?? 1) - 1 };
}

function monthKey(year: number, monthIndex: number): string {
  return `${year}-${String(monthIndex + 1).padStart(2, "0")}`;
}

function dayKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(
    date.getDate(),
  ).padStart(2, "0")}`;
}

export function currentMonthKey(): string {
  const now = new Date();
  return monthKey(now.getFullYear(), now.getMonth());
}

function ChevronLeft() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-4 w-4"
      aria-hidden="true"
    >
      <path d="m14.5 6-6 6 6 6" />
    </svg>
  );
}

function ChevronRight() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-4 w-4"
      aria-hidden="true"
    >
      <path d="m9.5 6 6 6-6 6" />
    </svg>
  );
}

const navButtonClass =
  "inline-flex cursor-pointer items-center justify-center rounded-lg border border-slate-300 p-1.5 text-slate-600 transition hover:bg-slate-50";

export default function BookingCalendar({
  bookings,
  month,
  onMonthChange,
}: {
  bookings: BookingRecord[];
  month: string;
  onMonthChange: (month: string) => void;
}) {
  const t = useTranslations("Bookings");
  const c = useTranslations("Common");
  const statusLabels = useTranslations("Status");
  const locale = useLocale();

  // Force Latin digits (e.g. Arabic-Indic would otherwise be used for "ar").
  const formatLocale = `${locale}-u-nu-latn`;

  const { year, monthIndex } = parseMonth(month);
  const firstOfMonth = new Date(year, monthIndex, 1);
  const leadingDays = (firstOfMonth.getDay() + 6) % 7;
  const gridStart = new Date(year, monthIndex, 1 - leadingDays);
  const todayKey = dayKey(new Date());

  // 2024-01-01 is a Monday, so this reference week yields Mon–Sun labels.
  const weekdayLabels = Array.from({ length: 7 }, (_, index) =>
    new Date(2024, 0, 1 + index).toLocaleDateString(formatLocale, {
      weekday: "short",
    }),
  );

  const monthLabel = firstOfMonth.toLocaleDateString(formatLocale, {
    month: "long",
    year: "numeric",
  });

  const cells = Array.from({ length: 42 }, (_, index) => {
    const date = new Date(
      gridStart.getFullYear(),
      gridStart.getMonth(),
      gridStart.getDate() + index,
    );

    const key = dayKey(date);
    const dayBookings = bookings.filter((booking) => {
      const start = booking.start_date.slice(0, 10);
      const end = booking.end_date.slice(0, 10);
      return key >= start && key <= end;
    });

    return {
      key,
      date,
      inMonth: date.getMonth() === monthIndex,
      isToday: key === todayKey,
      dayBookings,
    };
  });

  const visibleCount = cells.filter(
    (cell) => cell.inMonth && cell.dayBookings.length > 0,
  ).length;

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-baseline gap-2">
          <h3 className="text-base font-semibold text-slate-900">
            {monthLabel}
          </h3>
          <span className="text-xs font-medium text-slate-400">
            {t("bookedDays", { count: visibleCount })}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            aria-label={t("previousMonth")}
            onClick={() => onMonthChange(monthKey(year, monthIndex - 1))}
            className={navButtonClass}
          >
            <ChevronLeft />
          </button>

          <button
            type="button"
            onClick={() => onMonthChange(currentMonthKey())}
            className="cursor-pointer rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-50"
          >
            {t("today")}
          </button>

          <button
            type="button"
            aria-label={t("nextMonth")}
            onClick={() => onMonthChange(monthKey(year, monthIndex + 1))}
            className={navButtonClass}
          >
            <ChevronRight />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-px overflow-hidden rounded-xl border border-slate-200 bg-slate-200 text-sm">
        {weekdayLabels.map((label, index) => (
          <div
            key={index}
            className="bg-slate-50 px-2 py-2 text-center text-xs font-medium uppercase tracking-wide text-slate-400"
          >
            {label}
          </div>
        ))}

        {cells.map((cell) => (
          <div
            key={cell.key}
            className={`min-h-28 bg-white p-1.5 ${
              cell.inMonth ? "" : "bg-slate-50/60"
            }`}
          >
            <div className="flex items-center justify-between">
              <span
                className={
                  cell.isToday
                    ? "flex h-6 w-6 items-center justify-center rounded-full bg-indigo-600 text-xs font-semibold text-white"
                    : `px-1 text-xs font-medium ${
                        cell.inMonth ? "text-slate-500" : "text-slate-300"
                      }`
                }
              >
                {cell.date.getDate()}
              </span>
            </div>

            <div className="mt-1 space-y-1">
              {cell.dayBookings.slice(0, 3).map((booking) => (
                <div
                  key={booking.id}
                  title={`${booking.resource?.name ?? c("unassigned")} · ${
                    booking.client?.name ?? c("noClient")
                  } · ${statusLabels(booking.status)}`}
                  className={`truncate rounded border-l-2 px-1.5 py-0.5 text-[11px] font-medium ${chipStyles[booking.status]}`}
                >
                  {booking.resource?.name ?? c("unassigned")}
                </div>
              ))}

              {cell.dayBookings.length > 3 && (
                <p className="px-1.5 text-[11px] font-medium text-slate-400">
                  {t("more", { count: cell.dayBookings.length - 3 })}
                </p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
