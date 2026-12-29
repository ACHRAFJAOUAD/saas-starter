"use client";

import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";

import type { BookingRecord } from "@/lib/bookings";
import BookingCalendar from "./booking-calendar";
import BookingsList from "./bookings-list";

type BookingsView = "list" | "calendar";

export default function BookingsBoard({
  bookings,
  canUpdate,
  canDelete,
  initialView,
  initialMonth,
}: {
  bookings: BookingRecord[];
  canUpdate: boolean;
  canDelete: boolean;
  initialView: BookingsView;
  initialMonth: string;
}) {
  const t = useTranslations("Bookings");
  const c = useTranslations("Common");
  const locale = useLocale();

  const [view, setView] = useState<BookingsView>(initialView);
  const [month, setMonth] = useState(initialMonth);

  const views: { value: BookingsView; label: string }[] = [
    { value: "list", label: t("viewList") },
    { value: "calendar", label: t("viewCalendar") },
  ];

  useEffect(() => {
    const params = new URLSearchParams();

    if (view === "calendar") {
      params.set("view", "calendar");
      params.set("month", month);
    }

    const query = params.toString();
    const base = `/${locale}/bookings`;

    window.history.replaceState(null, "", query ? `${base}?${query}` : base);
  }, [view, month, locale]);

  return (
    <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <h2 className="text-[16px] font-semibold leading-6 text-light-on-surface font-headline">
            {t("allBookings")}
          </h2>
          <span className="text-[12px] font-medium leading-4 text-light-on-surface-variant tabular-nums">
            {c("total", { count: bookings.length })}
          </span>
        </div>

        <div
          role="tablist"
          aria-label={t("viewAria")}
          className="inline-flex rounded border border-light-outline-variant bg-light-surface-container-low p-0.5"
        >
          {views.map((option) => {
            const active = view === option.value;

            return (
              <button
                key={option.value}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setView(option.value)}
                className={`cursor-pointer rounded-sm px-3 py-1.5 text-[12px] font-medium leading-4 transition-colors ${
                  active
                    ? "bg-light-primary-container text-light-on-primary-container"
                    : "text-light-on-surface-variant hover:text-light-on-surface"
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      {view === "list" ? (
        <BookingsList
          bookings={bookings}
          canUpdate={canUpdate}
          canDelete={canDelete}
        />
      ) : (
        <BookingCalendar
          bookings={bookings}
          month={month}
          onMonthChange={setMonth}
        />
      )}
    </section>
  );
}
