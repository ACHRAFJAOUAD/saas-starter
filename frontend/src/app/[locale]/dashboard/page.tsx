export const instant = false;

import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getLocale } from "next-intl/server";

import AppSidebar from "@/components/app-sidebar";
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
    <div className="flex h-screen overflow-hidden bg-light-surface">
      <AppSidebar
        name={user.name}
        email={user.email}
        role={user.role}
        permissions={user.permissions}
      />

      {/* Main column — scrolls independently so the sidebar stays fixed */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto pt-14 pb-16 lg:pt-0 lg:pb-0">
        <Suspense fallback={<DashboardSkeleton />}>
          <DashboardData
            token={session.token}
            userName={user.name}
            permissions={user.permissions}
          />
        </Suspense>
      </div>
    </div>
  );
}
