export const instant = false;

import { Suspense } from "react";
import { redirect } from "next/navigation";
import { io } from "next/cache";
import { getLocale } from "next-intl/server";

import AppSidebar from "@/components/app-sidebar";
import { hasPermission } from "@/lib/permissions";
import { getSession } from "@/lib/session";
import BookingsData from "./bookings-data";
import BookingsSkeleton from "./bookings-skeleton";

type BookingsView = "list" | "calendar";

async function currentMonth(): Promise<string> {
  // Cache Components forbids reading the current time during prerendering.
  // await io() waits for the request so the calendar opens on the real month.
  await io();
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

export default async function BookingsPage({
  searchParams,
}: {
  searchParams: Promise<{ view?: string; month?: string; new?: string }>;
}) {
  const session = await getSession();

  if (!session) {
    redirect(`/${await getLocale()}/login`);
  }

  const params = await searchParams;
  const view: BookingsView = params.view === "calendar" ? "calendar" : "list";
  const month = /^\d{4}-\d{2}$/.test(params.month ?? "")
    ? (params.month as string)
    : await currentMonth();
  const openCreate = params.new === "1";

  const { user } = session;

  // Members without read access cannot open the bookings module at all.
  if (!hasPermission(user.permissions, "bookings.read")) {
    redirect(`/${await getLocale()}/dashboard`);
  }

  return (
    <div className="flex h-screen overflow-hidden bg-light-surface">
      <AppSidebar
        name={user.name}
        email={user.email}
        role={user.role}
        permissions={user.permissions}
      />

      {/* Main column — scrolls independently so the sidebar stays fixed */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto pt-14 pb-16 lg:pt-0 lg:pb-0">
        <main className="flex-1 p-6 lg:p-8 max-w-[1440px] w-full mx-auto flex flex-col gap-6">
          <Suspense fallback={<BookingsSkeleton />}>
            <BookingsData
              token={session.token}
              canCreate={hasPermission(user.permissions, "bookings.create")}
              canUpdate={hasPermission(user.permissions, "bookings.update")}
              canDelete={hasPermission(user.permissions, "bookings.delete")}
              view={view}
              month={month}
              openCreate={openCreate}
            />
          </Suspense>
        </main>
      </div>
    </div>
  );
}
