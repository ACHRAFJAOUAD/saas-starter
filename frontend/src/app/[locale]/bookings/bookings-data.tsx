import { getLocale, getTranslations } from "next-intl/server";
import { redirect } from "next/navigation";

import { ApiError } from "@/lib/api";
import { sessionExpiredHref } from "@/lib/session-redirect";
import { type BookingRecord, getBookings } from "@/lib/bookings";
import { type Client, getClients } from "@/lib/clients";
import { getResources, type Resource } from "@/lib/resources";
import CreateDialog from "@/components/create-dialog";
import BookingForm from "./booking-form";
import BookingsBoard from "./bookings-board";

function getToday(): string {
  // en-CA formats as YYYY-MM-DD, matching the HTML date input value format.
  return new Date().toLocaleDateString("en-CA");
}

export default async function BookingsData({
  token,
  canCreate,
  canUpdate,
  canDelete,
  view,
  month,
  openCreate,
}: {
  token: string;
  canCreate: boolean;
  canUpdate: boolean;
  canDelete: boolean;
  view: "list" | "calendar";
  month: string;
  openCreate: boolean;
}) {
  const t = await getTranslations("Bookings");
  let bookings: BookingRecord[];
  let resources: Resource[];
  let clients: Client[];

  try {
    // The resource and client lists are only needed for the create form, so
    // members who cannot create bookings never request them (and never 403).
    [bookings, resources, clients] = await Promise.all([
      getBookings(token),
      canCreate ? getResources(token) : Promise.resolve([]),
      canCreate ? getClients(token) : Promise.resolve([]),
    ]);
  } catch (error) {
    if (
      error instanceof ApiError &&
      (error.status === 401 || error.status === 403)
    ) {
      redirect(sessionExpiredHref(await getLocale()));
    }

    throw error;
  }

  return (
    <div className="flex flex-col gap-6">
      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-[24px] font-bold leading-8 tracking-tight text-light-on-surface font-headline">
              {t("title")}
            </h1>
            <p className="mt-2 text-[14px] leading-5 text-light-on-surface-variant">
              {t("intro")}
            </p>
          </div>

          {canCreate && (
            <CreateDialog
              label={t("newBooking")}
              title={t("newBooking")}
              defaultOpen={openCreate}
            >
              <BookingForm
                resources={resources}
                clients={clients}
                today={getToday()}
              />
            </CreateDialog>
          )}
        </div>
      </section>

      <BookingsBoard
        bookings={bookings}
        canUpdate={canUpdate}
        canDelete={canDelete}
        initialView={view}
        initialMonth={month}
      />
    </div>
  );
}
