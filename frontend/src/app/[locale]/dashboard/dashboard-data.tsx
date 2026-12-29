import { useTranslations } from "next-intl";
import { getLocale, getTranslations } from "next-intl/server";
import { redirect } from "next/navigation";

import StatusBadge from "@/components/status-badge";
import { Link } from "@/i18n/navigation";
import { ApiError } from "@/lib/api";
import { hasPermission } from "@/lib/permissions";
import { sessionExpiredHref } from "@/lib/session-redirect";
import {
  getDashboardSummary,
  type DashboardBooking,
  type DashboardSummary,
} from "@/lib/dashboard";

function formatDate(value: string): string {
  const [year, month, day] = value.slice(0, 10).split("-");
  if (!year || !month || !day) return value;
  return `${day}/${month}/${year}`;
}

function formatAmount(value: string | number): string {
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(value));
}

/* ── Stat card ─────────────────────────────────────────────── */
function StatCard({
  label,
  value,
  icon,
  badge,
}: {
  label: string;
  value: number;
  icon: string;
  badge?: string;
}) {
  return (
    <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <span className="text-[12px] font-medium leading-4 text-light-on-surface-variant">
          {label}
        </span>
        <span
          className="material-symbols-outlined text-[18px] text-light-on-surface-variant"
          aria-hidden="true"
        >
          {icon}
        </span>
      </div>
      <div className="flex items-center justify-between gap-2">
        <span className="text-[24px] font-bold leading-8 tracking-tight text-light-on-surface tabular-nums">
          {value}
        </span>
        {badge && (
          <span className="text-[11px] font-medium leading-[14px] text-on-success-container bg-success-container px-2 py-0.5 rounded-full tabular-nums">
            {badge}
          </span>
        )}
      </div>
    </article>
  );
}

/* ── Recent bookings table ──────────────────────────────────── */
function RecentBookingsTable({ bookings }: { bookings: DashboardBooking[] }) {
  const t = useTranslations("Dashboard");
  const c = useTranslations("Common");

  if (bookings.length === 0) {
    return (
      <p className="py-8 text-center text-[13px] text-light-on-surface-variant">
        {t("noBookings")}
      </p>
    );
  }

  return (
    <div className="-mx-2 overflow-x-auto">
      <table className="w-full min-w-[520px] border-collapse">
        <thead>
          <tr className="text-left">
            <th className="px-2 py-2 text-[11px] font-medium leading-[14px] tracking-wide uppercase text-light-on-surface-variant">
              {c("client")}
            </th>
            <th className="px-2 py-2 text-[11px] font-medium leading-[14px] tracking-wide uppercase text-light-on-surface-variant">
              {c("resource")}
            </th>
            <th className="px-2 py-2 text-[11px] font-medium leading-[14px] tracking-wide uppercase text-light-on-surface-variant">
              {c("dates")}
            </th>
            <th className="px-2 py-2 text-[11px] font-medium leading-[14px] tracking-wide uppercase text-light-on-surface-variant">
              {c("status")}
            </th>
            <th className="px-2 py-2 text-right text-[11px] font-medium leading-[14px] tracking-wide uppercase text-light-on-surface-variant">
              {c("amount")}
            </th>
          </tr>
        </thead>
        <tbody>
          {bookings.map((booking) => (
            <tr
              key={booking.id}
              className="border-t border-light-outline-variant hover:bg-light-surface-container-low transition-colors"
            >
              <td className="px-2 py-3 text-[14px] font-semibold leading-5 text-light-on-surface">
                {booking.client?.name ?? "—"}
              </td>
              <td className="px-2 py-3 text-[13px] leading-[18px] text-light-on-surface-variant">
                {booking.resource?.name ?? "—"}
              </td>
              <td className="px-2 py-3 text-[12px] font-mono leading-4 text-light-on-surface-variant tabular-nums">
                {formatDate(booking.start_date)} –{" "}
                {formatDate(booking.end_date)}
              </td>
              <td className="px-2 py-3">
                <StatusBadge status={booking.status} />
              </td>
              <td className="px-2 py-3 text-right text-[12px] font-mono leading-4 tabular-nums text-light-on-surface-variant">
                {formatAmount(booking.total_price)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ── Upcoming list ──────────────────────────────────────────── */
function UpcomingList({ bookings }: { bookings: DashboardBooking[] }) {
  const t = useTranslations("Dashboard");
  const c = useTranslations("Common");

  if (bookings.length === 0) {
    return (
      <p className="py-8 text-center text-[13px] text-light-on-surface-variant">
        {t("noUpcoming")}
      </p>
    );
  }

  return (
    <ul className="divide-y divide-light-outline-variant">
      {bookings.map((booking) => (
        <li
          key={booking.id}
          className="flex items-start justify-between gap-3 py-3"
        >
          <div className="min-w-0">
            <p className="truncate text-[14px] font-semibold leading-5 text-light-on-surface">
              {booking.resource?.name ?? c("unassigned")}
            </p>
            <p className="mt-0.5 truncate text-[13px] leading-[18px] text-light-on-surface-variant">
              {booking.client?.name ?? c("noClient")} ·{" "}
              {formatDate(booking.start_date)}
            </p>
          </div>
          <StatusBadge status={booking.status} />
        </li>
      ))}
    </ul>
  );
}

/* ── Main dashboard component ───────────────────────────────── */
export default async function DashboardData({
  token,
  userName,
  permissions,
}: {
  token: string;
  userName: string;
  permissions: string[];
}) {
  const t = await getTranslations("Dashboard");
  let summary: DashboardSummary;

  const canCreateBookings = hasPermission(permissions, "bookings.create");
  const canReadBookings = hasPermission(permissions, "bookings.read");

  try {
    summary = await getDashboardSummary(token);
  } catch (error) {
    if (
      error instanceof ApiError &&
      (error.status === 401 || error.status === 403)
    ) {
      redirect(sessionExpiredHref(await getLocale()));
    }
    throw error;
  }

  const { tenant, stats, recent_bookings, upcoming_bookings } = summary;
  const companyName = tenant?.name ?? t("yourWorkspace");

  /* Greeting based on current hour */
  const hour = new Date().getHours();
  const greeting =
    hour < 12
      ? t("goodMorning", { name: userName })
      : hour < 18
        ? t("goodAfternoon", { name: userName })
        : t("goodEvening", { name: userName });

  const today = new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(new Date());

  return (
    <main className="flex-1 p-6 lg:p-8 max-w-[1440px] w-full mx-auto flex flex-col gap-6">
      {/* ── Page header ── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <span className="text-[12px] font-medium leading-4 text-light-primary bg-success-container px-2 py-0.5 rounded-full">
              {companyName}
            </span>
            <span className="text-[12px] font-mono leading-4 text-light-on-surface-variant">
              {today}
            </span>
          </div>
          <h1 className="text-[24px] font-bold leading-8 tracking-tight text-light-on-surface font-headline">
            {greeting}
          </h1>
          <p className="text-[14px] leading-5 text-light-on-surface-variant">
            {t("intro")}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {canCreateBookings && (
            <Link
              href="/bookings?new=1"
              className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded bg-light-primary text-light-on-primary text-[14px] font-medium leading-5 hover:bg-light-primary-container transition-colors"
            >
              <span
                className="material-symbols-outlined text-[18px]"
                aria-hidden="true"
              >
                add
              </span>
              {t("newBooking")}
            </Link>
          )}
        </div>
      </div>

      {/* ── KPI stat cards ── */}
      <section
        aria-label="Key metrics"
        className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4"
      >
        <StatCard
          label={t("totalBookings")}
          value={stats.total_bookings}
          icon="receipt_long"
        />
        <StatCard
          label={t("upcomingBookings")}
          value={stats.upcoming_bookings}
          icon="event_upcoming"
        />
        <StatCard
          label={t("completedBookings")}
          value={stats.completed_bookings}
          icon="task_alt"
        />
        <StatCard
          label={t("totalClients")}
          value={stats.total_clients}
          icon="group"
        />
        <StatCard
          label={t("totalResources")}
          value={stats.total_resources}
          icon="inventory_2"
        />
      </section>

      {/* ── Tables row ── */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent bookings */}
        <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="text-[16px] font-semibold leading-6 text-light-on-surface font-headline">
              {t("recentBookings")}
            </h2>
            {canReadBookings && (
              <Link
                href="/bookings"
                className="text-[12px] font-medium leading-4 text-light-primary hover:underline"
              >
                {t("viewAll")}
              </Link>
            )}
          </div>
          <RecentBookingsTable bookings={recent_bookings} />
        </article>

        {/* Upcoming appointments */}
        <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="text-[16px] font-semibold leading-6 text-light-on-surface font-headline">
              {t("upcomingAppointments")}
            </h2>
            {canReadBookings && (
              <Link
                href="/bookings"
                className="text-[12px] font-medium leading-4 text-light-primary hover:underline"
              >
                {t("viewAll")}
              </Link>
            )}
          </div>
          <UpcomingList bookings={upcoming_bookings} />
        </article>
      </section>
    </main>
  );
}
