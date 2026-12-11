import { redirect } from "next/navigation";

import { ApiError } from "@/lib/api";
import {
  getBookings,
  getClients,
  getResources,
  type BookingRecord,
  type ClientOption,
  type ResourceOption,
} from "@/lib/bookings";
import BookingForm from "./booking-form";
import BookingsList from "./bookings-list";

function getToday(): string {
  // en-CA formats as YYYY-MM-DD, matching the HTML date input value format.
  return new Date().toLocaleDateString("en-CA");
}

export default async function BookingsData({
  token,
  canManage,
}: {
  token: string;
  canManage: boolean;
}) {
  let bookings: BookingRecord[];
  let resources: ResourceOption[];
  let clients: ClientOption[];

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
      redirect("/login");
    }

    throw error;
  }

  return (
    <div className="space-y-8">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Bookings
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Create a booking or review your agency&apos;s upcoming schedule.
        </p>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold text-slate-900">
          New booking
        </h2>

        <BookingForm
          resources={resources}
          clients={clients}
          today={getToday()}
        />
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900">All bookings</h2>
          <span className="text-xs font-medium text-slate-400">
            {bookings.length} total
          </span>
        </div>

        <BookingsList bookings={bookings} canManage={canManage} />
      </section>
    </div>
  );
}
