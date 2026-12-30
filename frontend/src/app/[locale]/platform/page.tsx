export const instant = false;

import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getLocale } from "next-intl/server";

import AppSidebar from "@/components/app-sidebar";
import { getSession } from "@/lib/session";
import PlatformData from "./platform-data";
import PlatformSkeleton from "./platform-skeleton";

export default async function PlatformPage() {
  const session = await getSession();
  const locale = await getLocale();

  if (!session) {
    redirect(`/${locale}/login`);
  }

  const { user } = session;

  // Tenant members have their own workspace; the console is platform-only.
  if (!user.platform_role) {
    redirect(`/${locale}/dashboard`);
  }

  return (
    <div className="flex h-screen overflow-hidden bg-light-surface">
      <AppSidebar
        name={user.name}
        email={user.email}
        role={user.platform_role}
        platform
        platformPermissions={user.platform_permissions}
      />

      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto pt-14 pb-16 lg:pt-0 lg:pb-0">
        <Suspense fallback={<PlatformSkeleton />}>
          <PlatformData
            token={session.token}
            name={user.name}
            platformPermissions={user.platform_permissions}
          />
        </Suspense>
      </div>
    </div>
  );
}
