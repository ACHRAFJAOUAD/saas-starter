export const instant = false;

import { Suspense } from "react";
import { redirect } from "next/navigation";

import { getSession } from "@/lib/session";
import DashboardData from "./dashboard-data";
import DashboardSkeleton from "./dashboard-skeleton";
import LogoutButton from "./logout-button";

export default async function DashboardPage() {
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  const { user } = session;

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-sm font-bold text-white">
              S
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900">
                SaaS Booking
              </p>
              <p className="text-xs text-slate-500">Dashboard</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-medium text-slate-900">{user.name}</p>
              <p className="text-xs text-slate-500">{user.email}</p>
            </div>

            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium capitalize text-slate-600">
              {user.role}
            </span>

            <LogoutButton />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-8">
        <Suspense fallback={<DashboardSkeleton />}>
          <DashboardData token={session.token} userName={user.name} />
        </Suspense>
      </main>
    </div>
  );
}
