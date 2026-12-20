export const instant = false;

import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getLocale } from "next-intl/server";

import AppSidebar from "@/components/app-sidebar";
import { getSession } from "@/lib/session";
import BookingsData from "./bookings-data";
import BookingsSkeleton from "./bookings-skeleton";

type BookingsView = "list" | "calendar";

function currentMonth(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

export default async function BookingsPage({
  searchParams,
}: {
  searchParams: Promise<{ view?: string; month?: string }>;
}) {
  const session = await getSession();

  if (!session) {
    redirect(`/${await getLocale()}/login`);
  }

  const params = await searchParams;
  const view: BookingsView = params.view === "calendar" ? "calendar" : "list";
  const month = /^\d{4}-\d{2}$/.test(params.month ?? "")
    ? (params.month as string)
    : currentMonth();

  const { user } = session;
  const canManage = user.role === "admin" || user.role === "manager";

  return (
    <div className="flex min-h-screen bg-light-surface">
      <AppSidebar name={user.name} email={user.email} role={user.role} />

      {/* Main column — offset on mobile for top bar + bottom nav */}
      <div className="flex-1 flex flex-col min-w-0 pt-14 pb-16 lg:pt-0 lg:pb-0">
        <main className="flex-1 p-6 lg:p-8 max-w-[1440px] w-full mx-auto flex flex-col gap-6">
          <Suspense fallback={<BookingsSkeleton />}>
            <BookingsData
              token={session.token}
              canManage={canManage}
              view={view}
              month={month}
            />
          </Suspense>
        </main>
      </div>
    </div>
  );
}
