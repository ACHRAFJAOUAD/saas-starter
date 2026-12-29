export const instant = false;

import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getLocale } from "next-intl/server";

import AppSidebar from "@/components/app-sidebar";
import { hasPermission } from "@/lib/permissions";
import { getSession } from "@/lib/session";
import ResourcesData from "./resources-data";
import ResourcesSkeleton from "./resources-skeleton";

export default async function ResourcesPage() {
  const session = await getSession();

  if (!session) {
    redirect(`/${await getLocale()}/login`);
  }

  const { user } = session;

  // Members without read access cannot open the resources module at all.
  if (!hasPermission(user.permissions, "resources.read")) {
    redirect(`/${await getLocale()}/dashboard`);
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
        <main className="flex-1 p-6 lg:p-8 max-w-[1440px] w-full mx-auto flex flex-col gap-6">
          <Suspense fallback={<ResourcesSkeleton />}>
            <ResourcesData
              token={session.token}
              canCreate={hasPermission(user.permissions, "resources.create")}
              canUpdate={hasPermission(user.permissions, "resources.update")}
              canDelete={hasPermission(user.permissions, "resources.delete")}
            />
          </Suspense>
        </main>
      </div>
    </div>
  );
}
