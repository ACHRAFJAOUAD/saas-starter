export const instant = false;

import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getLocale } from "next-intl/server";

import AppSidebar from "@/components/app-sidebar";
import { hasPlatformPermission } from "@/lib/permissions";
import { getSession } from "@/lib/session";
import PlatformTeamData from "./team-data";
import PlatformTeamSkeleton from "./team-skeleton";

export default async function PlatformTeamPage() {
  const session = await getSession();
  const locale = await getLocale();

  if (!session) {
    redirect(`/${locale}/login`);
  }

  const { user } = session;

  if (!user.platform_role) {
    redirect(`/${locale}/dashboard`);
  }

  if (!hasPlatformPermission(user.platform_permissions, "platform_team.read")) {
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
        <Suspense fallback={<PlatformTeamSkeleton />}>
          <PlatformTeamData
            token={session.token}
            currentUserId={user.id}
            platformPermissions={user.platform_permissions}
          />
        </Suspense>
      </div>
    </div>
  );
}
