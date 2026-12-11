export const instant = false;

import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getLocale } from "next-intl/server";

import AppHeader from "@/components/app-header";
import { getSession } from "@/lib/session";
import DashboardData from "./dashboard-data";
import DashboardSkeleton from "./dashboard-skeleton";

export default async function DashboardPage() {
  const session = await getSession();

  if (!session) {
    redirect(`/${await getLocale()}/login`);
  }

  const { user } = session;

  return (
    <div className="min-h-screen bg-slate-100">
      <AppHeader name={user.name} email={user.email} role={user.role} />

      <main className="mx-auto max-w-7xl px-6 py-8">
        <Suspense fallback={<DashboardSkeleton />}>
          <DashboardData token={session.token} userName={user.name} />
        </Suspense>
      </main>
    </div>
  );
}
