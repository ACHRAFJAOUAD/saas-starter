import { getLocale, getTranslations } from "next-intl/server";
import { redirect } from "next/navigation";

import { ApiError } from "@/lib/api";
import { type BookingRecord, getBookings } from "@/lib/bookings";
import { type Client, getClients } from "@/lib/clients";
import { getResources, type Resource } from "@/lib/resources";
import BookingForm from "./booking-form";
import BookingsBoard from "./bookings-board";

function getToday(): string {
  // en-CA formats as YYYY-MM-DD, matching the HTML date input value format.
  return new Date().toLocaleDateString("en-CA");
}

export default async function BookingsData({
  token,
  canManage,
  view,
  month,
}: {
  token: string;
  canManage: boolean;
  view: "list" | "calendar";
  month: string;
}) {
  const t = await getTranslations("Bookings");
  let bookings: BookingRecord[];
  let resources: Resource[];
  let clients: Client[];

  try {
    [bookings, resources, clients] = await Promise.all([
      getBookings(token),
      getResources(token),
      getClients(token),
    ]);
  } catch (error) {
    if (
      error instanceof ApiError &&
      (error.status === 401 || error.status === 403)
    ) {
      redirect(`/${await getLocale()}/login`);
    }

    throw error;
  }

  return (
    <div className="space-y-8">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          {t("title")}
        </h1>
        <p className="mt-2 text-sm text-slate-500">{t("intro")}</p>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold text-slate-900">
          {t("newBooking")}
        </h2>

        <BookingForm
          resources={resources}
          clients={clients}
          today={getToday()}
        />
      </section>

      <BookingsBoard
        bookings={bookings}
        canManage={canManage}
        initialView={view}
        initialMonth={month}
      />
    </div>
  );
}
