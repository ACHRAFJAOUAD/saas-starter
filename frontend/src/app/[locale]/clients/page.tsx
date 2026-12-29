export const instant = false;

import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getLocale } from "next-intl/server";

import AppSidebar from "@/components/app-sidebar";
import { hasPermission } from "@/lib/permissions";
import { getSession } from "@/lib/session";
import ClientsData from "./clients-data";
import ClientsSkeleton from "./clients-skeleton";

export default async function ClientsPage() {
  const session = await getSession();

  if (!session) {
    redirect(`/${await getLocale()}/login`);
  }

  const { user } = session;

  // Members without read access cannot open the clients module at all.
  if (!hasPermission(user.permissions, "clients.read")) {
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
        <Suspense fallback={<ClientsSkeleton />}>
          <ClientsData
            token={session.token}
            canCreate={hasPermission(user.permissions, "clients.create")}
            canUpdate={hasPermission(user.permissions, "clients.update")}
            canDelete={hasPermission(user.permissions, "clients.delete")}
          />
        </Suspense>
      </div>
    </div>
  );
}
