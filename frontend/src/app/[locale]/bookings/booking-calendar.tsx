"use client";

import { useLocale, useTranslations } from "next-intl";

import type { BookingRecord, BookingStatus } from "@/lib/bookings";

const chipStyles: Record<BookingStatus, string> = {
  pending:
    "border-warning-container bg-warning-container text-on-warning-container",
  confirmed:
    "border-success-container bg-success-container text-on-success-container",
  cancelled:
    "border-light-error bg-light-error-container text-light-on-error-container",
  completed:
    "border-light-outline-variant bg-neutral-badge-container text-on-neutral-badge-container",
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
  "inline-flex cursor-pointer items-center justify-center rounded border border-light-outline-variant p-1.5 text-light-on-surface-variant transition-colors hover:bg-light-surface-container-low hover:text-light-on-surface";

const selectClass =
  "cursor-pointer rounded border border-light-outline-variant bg-light-surface-container-lowest px-2 py-1.5 text-[12px] font-medium leading-4 text-light-on-surface outline-none transition-colors focus:border-light-primary focus:ring-1 focus:ring-light-primary";

// Number of years shown on each side of the current year in the year dropdown.
const YEAR_WINDOW = 5;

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

  const monthOptions = Array.from({ length: 12 }, (_, index) => ({
    value: index,
    label: new Date(2024, index, 1).toLocaleDateString(formatLocale, {
      month: "long",
    }),
  }));

  // Stable baseline window around the current year, widened on demand so the
  // dropdown always covers any year that actually has bookings (and the year
  // currently in view) without shifting as the user navigates.
  const currentYear = Number(todayKey.slice(0, 4));
  const bookingYears = bookings
    .flatMap((booking) => [
      Number(booking.start_date.slice(0, 4)),
      Number(booking.end_date.slice(0, 4)),
    ])
    .filter((value) => Number.isFinite(value));

  const minYear = Math.min(currentYear - YEAR_WINDOW, year, ...bookingYears);
  const maxYear = Math.max(currentYear + YEAR_WINDOW, year, ...bookingYears);
  const yearOptions = Array.from(
    { length: maxYear - minYear + 1 },
    (_, index) => minYear + index,
  );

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
          <h3 className="text-[16px] font-semibold leading-6 text-light-on-surface font-headline">
            {monthLabel}
          </h3>
          <span className="text-[12px] font-medium leading-4 text-light-on-surface-variant tabular-nums">
            {t("bookedDays", { count: visibleCount })}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <select
            aria-label={t("month")}
            value={monthIndex}
            onChange={(event) =>
              onMonthChange(monthKey(year, Number(event.target.value)))
            }
            className={selectClass}
          >
            {monthOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>

          <select
            aria-label={t("year")}
            value={year}
            onChange={(event) =>
              onMonthChange(monthKey(Number(event.target.value), monthIndex))
            }
            className={selectClass}
          >
            {yearOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>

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
            className="cursor-pointer rounded border border-light-outline-variant px-3 py-1.5 text-[12px] font-medium leading-4 text-light-on-surface transition-colors hover:bg-light-surface-container-low"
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

      <div className="grid grid-cols-7 gap-px overflow-hidden rounded-md border border-light-outline-variant bg-light-outline-variant text-[14px]">
        {weekdayLabels.map((label, index) => (
          <div
            key={index}
            className="bg-light-surface-container-low px-2 py-2 text-center text-[11px] font-medium uppercase tracking-wide text-light-on-surface-variant"
          >
            {label}
          </div>
        ))}

        {cells.map((cell) => (
          <div
            key={cell.key}
            className={`min-h-28 bg-light-surface-container-lowest p-1.5 ${
              cell.inMonth ? "" : "bg-light-surface-container-low"
            }`}
          >
            <div className="flex items-center justify-between">
              <span
                className={
                  cell.isToday
                    ? "flex h-6 w-6 items-center justify-center rounded-full bg-light-primary-container text-[12px] font-semibold text-light-on-primary-container tabular-nums"
                    : `px-1 text-[12px] font-medium tabular-nums ${
                        cell.inMonth
                          ? "text-light-on-surface-variant"
                          : "text-light-outline"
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
                  className={`truncate rounded-sm border-s-2 px-1.5 py-0.5 text-[11px] font-medium ${chipStyles[booking.status]}`}
                >
                  {booking.resource?.name ?? c("unassigned")}
                </div>
              ))}

              {cell.dayBookings.length > 3 && (
                <p className="px-1.5 text-[11px] font-medium text-light-on-surface-variant">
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
