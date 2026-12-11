export const instant = false;

import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getLocale } from "next-intl/server";

import AppHeader from "@/components/app-header";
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
    <div className="min-h-screen bg-slate-100">
      <AppHeader name={user.name} email={user.email} role={user.role} />

      <main className="mx-auto max-w-7xl px-6 py-8">
        <Suspense fallback={<ResourcesSkeleton />}>
          <ResourcesData token={session.token} canManage={canManage} />
        </Suspense>
      </main>
    </div>
  );
}
