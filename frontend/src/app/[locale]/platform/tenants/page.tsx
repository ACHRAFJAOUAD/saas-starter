export const instant = false;

import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getLocale } from "next-intl/server";

import AppSidebar from "@/components/app-sidebar";
import { hasPlatformPermission } from "@/lib/permissions";
import { getSession } from "@/lib/session";
import TenantsData from "./tenants-data";
import TenantsSkeleton from "./tenants-skeleton";

export default async function TenantsPage() {
  const session = await getSession();
  const locale = await getLocale();

  if (!session) {
    redirect(`/${locale}/login`);
  }

  const { user } = session;

  if (!user.platform_role) {
    redirect(`/${locale}/dashboard`);
  }

  if (!hasPlatformPermission(user.platform_permissions, "tenants.read")) {
    redirect(`/${locale}/platform`);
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
        <Suspense fallback={<TenantsSkeleton />}>
          <TenantsData
            token={session.token}
            platformPermissions={user.platform_permissions}
          />
        </Suspense>
      </div>
    </div>
  );
}
