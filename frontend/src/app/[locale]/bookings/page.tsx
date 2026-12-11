export const instant = false;

import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getLocale } from "next-intl/server";

import AppHeader from "@/components/app-header";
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
    <div className="min-h-screen bg-slate-100">
      <AppHeader name={user.name} email={user.email} role={user.role} />

      <main className="mx-auto max-w-7xl px-6 py-8">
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
  );
}
