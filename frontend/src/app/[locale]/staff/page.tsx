export const instant = false;

import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getLocale } from "next-intl/server";

import AppSidebar from "@/components/app-sidebar";
import { getSession } from "@/lib/session";
import StaffData from "./staff-data";
import StaffSkeleton from "./staff-skeleton";

export default async function StaffPage() {
  const session = await getSession();
  const locale = await getLocale();

  if (!session) {
    redirect(`/${locale}/login`);
  }

  const { user } = session;

  // Only administrators can manage the workspace team.
  if (user.role !== "admin") {
    redirect(`/${locale}/dashboard`);
  }

  return (
    <div className="flex h-screen overflow-hidden bg-light-surface">
      <AppSidebar
        name={user.name}
        email={user.email}
        role={user.role}
        permissions={user.permissions}
      />
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto pt-14 pb-16 lg:pt-0 lg:pb-0">
        <Suspense fallback={<StaffSkeleton />}>
          <StaffData token={session.token} currentUserId={user.id} />
        </Suspense>
      </div>
    </div>
  );
}
