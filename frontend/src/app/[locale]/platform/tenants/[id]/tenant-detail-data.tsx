import { getLocale, getTranslations } from "next-intl/server";
import { notFound, redirect } from "next/navigation";

import StatusBadge from "@/components/status-badge";
import TenantStatusBadge from "@/components/tenant-status-badge";
import { Link } from "@/i18n/navigation";
import { ApiError } from "@/lib/api";
import type { BookingStatus } from "@/lib/bookings";
import { hasPlatformPermission } from "@/lib/permissions";
import { getTenant, type TenantDetail } from "@/lib/platform";
import { PLATFORM_LOCALE_LABELS } from "@/lib/platform-options";
import { sessionExpiredHref } from "@/lib/session-redirect";
import TenantEditDialog from "../tenant-edit-dialog";

const cardClass =
  "bg-light-surface-container-lowest border border-light-outline-variant rounded-md";

function formatDate(value: string | null): string {
  if (!value) {
    return "—";
  }

  const [year, month, day] = value.slice(0, 10).split("-");

  return year && month && day ? `${day}/${month}/${year}` : value;
}

export default async function TenantDetailData({
  token,
  id,
  platformPermissions,
}: {
  token: string;
  id: string;
  platformPermissions: string[];
}) {
  const t = await getTranslations("Tenants");
  const c = await getTranslations("Common");
  const locale = await getLocale();

  let detail: TenantDetail;

  try {
    detail = await getTenant(token, id);
  } catch (error) {
    if (error instanceof ApiError) {
      if (error.status === 404) {
        notFound();
      }

      if (error.status === 401 || error.status === 403) {
        redirect(sessionExpiredHref(locale));
      }
    }

    throw error;
  }

  const { tenant, members, clients, bookings } = detail;
  const canUpdate = hasPlatformPermission(
    platformPermissions,
    "tenants.update",
  );

  const format = (value: number) => new Intl.NumberFormat(locale).format(value);
  const formatAmount = (value: string | number) =>
    new Intl.NumberFormat(locale, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(Number(value));

  const stats = [
    { key: "membersCount", value: tenant.users_count },
    { key: "clientsCount", value: tenant.clients_count },
    { key: "resourcesCount", value: tenant.resources_count },
    { key: "bookingsCount", value: tenant.bookings_count },
  ] as const;

  return (
    <main className="flex-1 p-6 lg:p-8 max-w-[1440px] w-full mx-auto flex flex-col gap-6">
      {/* Back */}
      <Link
        href="/platform/tenants"
        className="inline-flex w-fit items-center gap-1.5 text-[13px] font-medium leading-5 text-light-on-surface-variant transition-colors hover:text-light-on-surface"
      >
        <span
          className="material-symbols-outlined text-[18px]"
          aria-hidden="true"
        >
          arrow_back
        </span>
        {t("backToList")}
      </Link>

      {/* Header */}
      <section className={`${cardClass} p-6 flex flex-col gap-5`}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center gap-3">
              <h1 className="text-[24px] font-bold leading-8 tracking-tight text-light-on-surface font-headline">
                {tenant.name}
              </h1>
              <TenantStatusBadge status={tenant.status} />
            </div>
            <span className="font-mono text-[13px] leading-5 text-light-on-surface-variant">
              {tenant.slug}
            </span>
            <span className="text-[13px] leading-5 text-light-on-surface-variant">
              {t("locale")}: {t(PLATFORM_LOCALE_LABELS[tenant.locale])}
            </span>
          </div>

          {canUpdate && <TenantEditDialog tenant={tenant} />}
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {stats.map((stat) => (
            <div
              key={stat.key}
              className="rounded border border-light-outline-variant bg-light-surface-container-low p-4 flex flex-col gap-1"
            >
              <span className="text-[12px] font-medium leading-4 text-light-on-surface-variant">
                {t(stat.key)}
              </span>
              <span className="font-headline text-[22px] font-bold leading-7 text-light-on-surface tabular-nums">
                {format(stat.value)}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Members */}
      <section className={`${cardClass} p-6 flex flex-col gap-4`}>
        <h2 className="text-[16px] font-semibold leading-6 text-light-on-surface font-headline">
          {t("members")}
        </h2>

        {members.length === 0 ? (
          <p className="py-6 text-center text-[13px] leading-[18px] text-light-on-surface-variant">
            {t("noMembers")}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[480px] border-collapse">
              <thead>
                <tr>
                  <th className="px-4 py-3 text-start text-[11px] font-medium leading-[14px] tracking-wide uppercase text-light-on-surface-variant">
                    {c("name")}
                  </th>
                  <th className="px-4 py-3 text-start text-[11px] font-medium leading-[14px] tracking-wide uppercase text-light-on-surface-variant">
                    {c("email")}
                  </th>
                  <th className="px-4 py-3 text-start text-[11px] font-medium leading-[14px] tracking-wide uppercase text-light-on-surface-variant">
                    {c("status")}
                  </th>
                  <th className="px-4 py-3 text-start text-[11px] font-medium leading-[14px] tracking-wide uppercase text-light-on-surface-variant">
                    {c("createdAt")}
                  </th>
                </tr>
              </thead>
              <tbody>
                {members.map((member) => (
                  <tr
                    key={member.id}
                    className="border-t border-light-outline-variant"
                  >
                    <td className="px-4 py-3 text-[14px] font-semibold leading-5 text-light-on-surface">
                      {member.name}
                    </td>
                    <td className="px-4 py-3 text-[14px] leading-5 text-light-on-surface-variant">
                      {member.email}
                    </td>
                    <td className="px-4 py-3 text-[14px] capitalize leading-5 text-light-on-surface-variant">
                      {member.role}
                    </td>
                    <td className="px-4 py-3 text-[14px] leading-5 text-light-on-surface-variant tabular-nums">
                      {formatDate(member.created_at)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Clients */}
      <section className={`${cardClass} p-6 flex flex-col gap-4`}>
        <h2 className="text-[16px] font-semibold leading-6 text-light-on-surface font-headline">
          {t("clients")}
        </h2>

        {clients.length === 0 ? (
          <p className="py-6 text-center text-[13px] leading-[18px] text-light-on-surface-variant">
            {t("noClients")}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[480px] border-collapse">
              <thead>
                <tr>
                  <th className="px-4 py-3 text-start text-[11px] font-medium leading-[14px] tracking-wide uppercase text-light-on-surface-variant">
                    {c("name")}
                  </th>
                  <th className="px-4 py-3 text-start text-[11px] font-medium leading-[14px] tracking-wide uppercase text-light-on-surface-variant">
                    {c("email")}
                  </th>
                  <th className="px-4 py-3 text-start text-[11px] font-medium leading-[14px] tracking-wide uppercase text-light-on-surface-variant">
                    {c("phone")}
                  </th>
                  <th className="px-4 py-3 text-start text-[11px] font-medium leading-[14px] tracking-wide uppercase text-light-on-surface-variant">
                    {c("createdAt")}
                  </th>
                </tr>
              </thead>
              <tbody>
                {clients.map((client) => (
                  <tr
                    key={client.id}
                    className="border-t border-light-outline-variant"
                  >
                    <td className="px-4 py-3 text-[14px] font-semibold leading-5 text-light-on-surface">
                      {client.name}
                    </td>
                    <td className="px-4 py-3 text-[14px] leading-5 text-light-on-surface-variant">
                      {client.email ?? c("unavailable")}
                    </td>
                    <td className="px-4 py-3 text-[14px] leading-5 text-light-on-surface-variant">
                      {client.phone ?? c("unavailable")}
                    </td>
                    <td className="px-4 py-3 text-[14px] leading-5 text-light-on-surface-variant tabular-nums">
                      {formatDate(client.created_at)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Bookings */}
      <section className={`${cardClass} p-6 flex flex-col gap-4`}>
        <h2 className="text-[16px] font-semibold leading-6 text-light-on-surface font-headline">
          {t("bookings")}
        </h2>

        {bookings.length === 0 ? (
          <p className="py-6 text-center text-[13px] leading-[18px] text-light-on-surface-variant">
            {t("noBookings")}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] border-collapse">
              <thead>
                <tr>
                  <th className="px-4 py-3 text-start text-[11px] font-medium leading-[14px] tracking-wide uppercase text-light-on-surface-variant">
                    {c("dates")}
                  </th>
                  <th className="px-4 py-3 text-start text-[11px] font-medium leading-[14px] tracking-wide uppercase text-light-on-surface-variant">
                    {c("resource")}
                  </th>
                  <th className="px-4 py-3 text-start text-[11px] font-medium leading-[14px] tracking-wide uppercase text-light-on-surface-variant">
                    {c("client")}
                  </th>
                  <th className="px-4 py-3 text-start text-[11px] font-medium leading-[14px] tracking-wide uppercase text-light-on-surface-variant">
                    {c("status")}
                  </th>
                  <th className="px-4 py-3 text-start text-[11px] font-medium leading-[14px] tracking-wide uppercase text-light-on-surface-variant">
                    {c("createdAt")}
                  </th>
                  <th className="px-4 py-3 text-end text-[11px] font-medium leading-[14px] tracking-wide uppercase text-light-on-surface-variant">
                    {c("amount")}
                  </th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((booking) => (
                  <tr
                    key={booking.id}
                    className="border-t border-light-outline-variant"
                  >
                    <td className="px-4 py-3 text-[13px] leading-5 text-light-on-surface-variant tabular-nums">
                      {formatDate(booking.start_date)} –{" "}
                      {formatDate(booking.end_date)}
                    </td>
                    <td className="px-4 py-3 text-[14px] font-semibold leading-5 text-light-on-surface">
                      {booking.resource?.name ?? c("unavailable")}
                    </td>
                    <td className="px-4 py-3 text-[14px] leading-5 text-light-on-surface-variant">
                      {booking.client?.name ?? c("noClient")}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={booking.status as BookingStatus} />
                    </td>
                    <td className="px-4 py-3 text-[14px] leading-5 text-light-on-surface-variant tabular-nums">
                      {formatDate(booking.created_at)}
                    </td>
                    <td className="px-4 py-3 text-end text-[14px] leading-5 text-light-on-surface tabular-nums">
                      {formatAmount(booking.total_price)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
