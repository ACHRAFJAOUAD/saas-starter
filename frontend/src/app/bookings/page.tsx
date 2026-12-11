export const instant = false;

import { Suspense } from "react";
import { redirect } from "next/navigation";

import AppHeader from "@/components/app-header";
import { getSession } from "@/lib/session";
import BookingsData from "./bookings-data";
import BookingsSkeleton from "./bookings-skeleton";

export default async function BookingsPage() {
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  const { user } = session;
  const canManage = user.role === "admin" || user.role === "manager";

  return (
    <div className="min-h-screen bg-slate-100">
      <AppHeader name={user.name} email={user.email} role={user.role} />

      <main className="mx-auto max-w-7xl px-6 py-8">
        <Suspense fallback={<BookingsSkeleton />}>
          <BookingsData token={session.token} canManage={canManage} />
        </Suspense>
      </main>
    </div>
  );
}
