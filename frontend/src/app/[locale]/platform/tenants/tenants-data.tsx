import { getLocale, getTranslations } from "next-intl/server";
import { redirect } from "next/navigation";

import CreateDialog from "@/components/create-dialog";
import { ApiError } from "@/lib/api";
import { hasPlatformPermission } from "@/lib/permissions";
import { getPlatformTenants, type PlatformTenant } from "@/lib/platform";
import { sessionExpiredHref } from "@/lib/session-redirect";
import TenantForm from "./tenant-form";
import TenantsList from "./tenants-list";

export default async function TenantsData({
  token,
  platformPermissions,
}: {
  token: string;
  platformPermissions: string[];
}) {
  const t = await getTranslations("Tenants");
  const c = await getTranslations("Common");

  let tenants: PlatformTenant[];

  try {
    tenants = await getPlatformTenants(token);
  } catch (error) {
    if (
      error instanceof ApiError &&
      (error.status === 401 || error.status === 403)
    ) {
      redirect(sessionExpiredHref(await getLocale()));
    }

    throw error;
  }

  const canCreate = hasPlatformPermission(platformPermissions, "tenants.create");

  return (
    <main className="flex-1 p-6 lg:p-8 max-w-[1440px] w-full mx-auto flex flex-col gap-6">
      {/* Page header */}
      <div className="flex flex-col gap-1">
        <h1 className="text-[24px] font-bold leading-8 tracking-tight text-light-on-surface font-headline">
          {t("title")}
        </h1>
        <p className="text-[14px] leading-5 text-light-on-surface-variant">
          {t("intro")}
        </p>
      </div>

      {/* All workspaces */}
      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-[16px] font-semibold leading-6 text-light-on-surface font-headline">
            {t("allTenants")}
          </h2>
          <div className="flex items-center gap-3">
            <span className="text-[12px] font-medium leading-4 text-light-on-surface-variant tabular-nums">
              {c("total", { count: tenants.length })}
            </span>
            {canCreate && (
              <CreateDialog label={t("newTenant")} title={t("newTenant")}>
                <TenantForm />
              </CreateDialog>
            )}
          </div>
        </div>

        <TenantsList
          tenants={tenants}
          platformPermissions={platformPermissions}
        />
      </section>
    </main>
  );
}
