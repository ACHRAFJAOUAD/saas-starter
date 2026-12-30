import { getLocale, getTranslations } from "next-intl/server";
import { redirect } from "next/navigation";

import TenantStatusBadge from "@/components/tenant-status-badge";
import { Link } from "@/i18n/navigation";
import { ApiError } from "@/lib/api";
import { hasPlatformPermission } from "@/lib/permissions";
import {
  getPlatformOverview,
  getPlatformTenants,
  type PlatformOverview,
  type PlatformTenant,
} from "@/lib/platform";
import { sessionExpiredHref } from "@/lib/session-redirect";

const cardClass =
  "bg-light-surface-container-lowest border border-light-outline-variant rounded-md";

export default async function PlatformData({
  token,
  name,
  platformPermissions,
}: {
  token: string;
  name: string;
  platformPermissions: string[];
}) {
  const t = await getTranslations("Platform");
  const tc = await getTranslations("Tenants");
  const locale = await getLocale();

  let overview: PlatformOverview;
  let tenants: PlatformTenant[];

  try {
    [overview, tenants] = await Promise.all([
      getPlatformOverview(token),
      getPlatformTenants(token),
    ]);
  } catch (error) {
    if (
      error instanceof ApiError &&
      (error.status === 401 || error.status === 403)
    ) {
      redirect(sessionExpiredHref(locale));
    }

    throw error;
  }

  const format = (value: number) => new Intl.NumberFormat(locale).format(value);

  const stats = [
    { key: "totalTenants", value: overview.tenants, icon: "apartment" },
    {
      key: "activeTenants",
      value: overview.active_tenants,
      icon: "check_circle",
    },
    {
      key: "suspendedTenants",
      value: overview.suspended_tenants,
      icon: "block",
    },
    { key: "totalUsers", value: overview.users, icon: "group" },
    { key: "totalClients", value: overview.clients, icon: "person" },
    { key: "totalResources", value: overview.resources, icon: "inventory_2" },
    { key: "totalBookings", value: overview.bookings, icon: "receipt_long" },
  ] as const;

  const canReadTenants = hasPlatformPermission(
    platformPermissions,
    "tenants.read",
  );
  const canReadTeam = hasPlatformPermission(
    platformPermissions,
    "platform_team.read",
  );

  const recent = tenants.slice(0, 5);

  return (
    <main className="flex-1 p-6 lg:p-8 max-w-[1440px] w-full mx-auto flex flex-col gap-6">
      {/* Page header */}
      <div className="flex flex-col gap-1">
        <span className="text-[12px] font-medium leading-4 text-light-primary">
          {t("eyebrow")}
        </span>
        <h1 className="text-[24px] font-bold leading-8 tracking-tight text-light-on-surface font-headline">
          {t("greeting", { name })}
        </h1>
        <p className="text-[14px] leading-5 text-light-on-surface-variant">
          {t("intro")}
        </p>
      </div>

      {/* Stats */}
      <section className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.key}
            className={`${cardClass} p-5 flex flex-col gap-2`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[12px] font-medium leading-4 text-light-on-surface-variant">
                {t(stat.key)}
              </span>
              <span
                className="material-symbols-outlined text-[20px] text-light-primary"
                aria-hidden="true"
              >
                {stat.icon}
              </span>
            </div>
            <span className="font-headline text-[28px] font-bold leading-9 text-light-on-surface tabular-nums">
              {format(stat.value)}
            </span>
          </div>
        ))}
      </section>

      {/* Quick links */}
      {(canReadTenants || canReadTeam) && (
        <section className="grid gap-4 lg:grid-cols-2">
          {canReadTenants && (
            <Link
              href="/platform/tenants"
              className={`${cardClass} p-5 flex items-center justify-between gap-4 transition-colors hover:bg-light-surface-container-low`}
            >
              <div className="flex flex-col gap-1">
                <span className="text-[15px] font-semibold leading-6 text-light-on-surface font-headline">
                  {t("manageTenants")}
                </span>
                <span className="text-[13px] leading-[18px] text-light-on-surface-variant">
                  {t("manageTenantsHint")}
                </span>
              </div>
              <span
                className="material-symbols-outlined text-[22px] text-light-primary"
                aria-hidden="true"
              >
                arrow_forward
              </span>
            </Link>
          )}

          {canReadTeam && (
            <Link
              href="/platform/team"
              className={`${cardClass} p-5 flex items-center justify-between gap-4 transition-colors hover:bg-light-surface-container-low`}
            >
              <div className="flex flex-col gap-1">
                <span className="text-[15px] font-semibold leading-6 text-light-on-surface font-headline">
                  {t("manageTeam")}
                </span>
                <span className="text-[13px] leading-[18px] text-light-on-surface-variant">
                  {t("manageTeamHint")}
                </span>
              </div>
              <span
                className="material-symbols-outlined text-[22px] text-light-primary"
                aria-hidden="true"
              >
                arrow_forward
              </span>
            </Link>
          )}
        </section>
      )}

      {/* Recent workspaces */}
      {canReadTenants && (
        <section className={`${cardClass} p-6 flex flex-col gap-4`}>
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-[16px] font-semibold leading-6 text-light-on-surface font-headline">
              {t("recentTenants")}
            </h2>
            <Link
              href="/platform/tenants"
              className="text-[13px] font-medium leading-5 text-light-primary transition-colors hover:text-light-primary-container"
            >
              {t("viewAll")}
            </Link>
          </div>

          {recent.length === 0 ? (
            <p className="py-6 text-center text-[13px] leading-[18px] text-light-on-surface-variant">
              {tc("empty")}
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] border-collapse">
                <thead>
                  <tr>
                    <th className="px-4 py-3 text-start text-[11px] font-medium leading-[14px] tracking-wide uppercase text-light-on-surface-variant">
                      {tc("name")}
                    </th>
                    <th className="px-4 py-3 text-start text-[11px] font-medium leading-[14px] tracking-wide uppercase text-light-on-surface-variant">
                      {tc("statusLabel")}
                    </th>
                    <th className="px-4 py-3 text-end text-[11px] font-medium leading-[14px] tracking-wide uppercase text-light-on-surface-variant">
                      {tc("membersCount")}
                    </th>
                    <th className="px-4 py-3 text-end text-[11px] font-medium leading-[14px] tracking-wide uppercase text-light-on-surface-variant">
                      {tc("clientsCount")}
                    </th>
                    <th className="px-4 py-3 text-end text-[11px] font-medium leading-[14px] tracking-wide uppercase text-light-on-surface-variant">
                      {tc("bookingsCount")}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {recent.map((tenant) => (
                    <tr
                      key={tenant.id}
                      className="border-t border-light-outline-variant hover:bg-light-surface-container-low transition-colors"
                    >
                      <td className="px-4 py-3">
                        <Link
                          href={`/platform/tenants/${tenant.id}`}
                          className="text-[14px] font-semibold leading-5 text-light-on-surface transition-colors hover:text-light-primary"
                        >
                          {tenant.name}
                        </Link>
                      </td>
                      <td className="px-4 py-3">
                        <TenantStatusBadge status={tenant.status} />
                      </td>
                      <td className="px-4 py-3 text-end text-[14px] leading-5 text-light-on-surface-variant tabular-nums">
                        {format(tenant.users_count)}
                      </td>
                      <td className="px-4 py-3 text-end text-[14px] leading-5 text-light-on-surface-variant tabular-nums">
                        {format(tenant.clients_count)}
                      </td>
                      <td className="px-4 py-3 text-end text-[14px] leading-5 text-light-on-surface-variant tabular-nums">
                        {format(tenant.bookings_count)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
    </main>
  );
}
