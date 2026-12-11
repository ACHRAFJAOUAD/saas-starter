"use client";

import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";

import type { BookingRecord } from "@/lib/bookings";
import BookingCalendar from "./booking-calendar";
import BookingsList from "./bookings-list";

type BookingsView = "list" | "calendar";

export default function BookingsBoard({
  bookings,
  canManage,
  initialView,
  initialMonth,
}: {
  bookings: BookingRecord[];
  canManage: boolean;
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

    window.history.replaceState(
      null,
      "",
      query ? `${base}?${query}` : base,
    );
  }, [view, month, locale]);

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <h2 className="text-lg font-semibold text-slate-900">
            {t("allBookings")}
          </h2>
          <span className="text-xs font-medium text-slate-400">
            {c("total", { count: bookings.length })}
          </span>
        </div>

        <div
          role="tablist"
          aria-label={t("viewAria")}
          className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5"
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
                className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium transition ${
                  active
                    ? "bg-white text-indigo-700 shadow-sm"
                    : "text-slate-500 hover:text-slate-700"
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      {view === "list" ? (
        <BookingsList bookings={bookings} canManage={canManage} />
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
