export const instant = false;

import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getLocale } from "next-intl/server";

import AppSidebar from "@/components/app-sidebar";
import { getSession } from "@/lib/session";
import ResourcesData from "./resources-data";
import ResourcesSkeleton from "./resources-skeleton";

export default async function ResourcesPage() {
  const session = await getSession();

  if (!session) {
    redirect(`/${await getLocale()}/login`);
  }

  const { user } = session;
  const canManage = user.role === "admin" || user.role === "manager";

  return (
    <div className="flex min-h-screen bg-light-surface">
      <AppSidebar name={user.name} email={user.email} role={user.role} />

      <div className="flex-1 flex flex-col min-w-0 pt-14 pb-16 lg:pt-0 lg:pb-0">
        <main className="flex-1 p-6 lg:p-8 max-w-[1440px] w-full mx-auto flex flex-col gap-6">
          <Suspense fallback={<ResourcesSkeleton />}>
            <ResourcesData token={session.token} canManage={canManage} />
          </Suspense>
        </main>
      </div>
    </div>
  );
}
