export const instant = false;

import { Suspense } from "react";
import { redirect } from "next/navigation";

import AppSidebar from "@/components/app-sidebar";
import { hasPlatformPermission } from "@/lib/permissions";
import { getSession } from "@/lib/session";
import TenantDetailData from "./tenant-detail-data";
import TenantDetailSkeleton from "./tenant-detail-skeleton";

export default async function TenantDetailPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const session = await getSession();
  const { locale, id } = await params;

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
        <Suspense fallback={<TenantDetailSkeleton />}>
          <TenantDetailData
            token={session.token}
            id={id}
            platformPermissions={user.platform_permissions}
          />
        </Suspense>
      </div>
    </div>
  );
}
