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
    <div className="flex flex-col gap-6">
      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6">
        <h1 className="text-[24px] font-bold leading-8 tracking-tight text-light-on-surface font-headline">
          {t("title")}
        </h1>
        <p className="mt-2 text-[14px] leading-5 text-light-on-surface-variant">
          {t("intro")}
        </p>
      </section>

      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6">
        <h2 className="mb-4 text-[16px] font-semibold leading-6 text-light-on-surface font-headline">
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
