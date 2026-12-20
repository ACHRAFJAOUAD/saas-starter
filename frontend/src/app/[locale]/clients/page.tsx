export const instant = false;

import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getLocale } from "next-intl/server";

import AppSidebar from "@/components/app-sidebar";
import { getSession } from "@/lib/session";
import ClientsData from "./clients-data";
import ClientsSkeleton from "./clients-skeleton";

export default async function ClientsPage() {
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
        <Suspense fallback={<ClientsSkeleton />}>
          <ClientsData token={session.token} canManage={canManage} />
        </Suspense>
      </div>
    </div>
  );
}
