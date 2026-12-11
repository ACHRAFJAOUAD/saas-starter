import type { ReactElement } from "react";
import { useTranslations } from "next-intl";
import { getLocale, getTranslations } from "next-intl/server";
import { redirect } from "next/navigation";

import StatusBadge from "@/components/status-badge";
import { Link } from "@/i18n/navigation";
import { ApiError } from "@/lib/api";
import {
  getDashboardSummary,
  type DashboardBooking,
  type DashboardSummary,
} from "@/lib/dashboard";

const amountFormatter = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

function formatDate(value: string): string {
  const [year, month, day] = value.slice(0, 10).split("-");

  if (!year || !month || !day) {
    return value;
  }

  return `${day}/${month}/${year}`;
}

type IconProps = { className?: string };

function CalendarIcon({ className }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect x="3" y="4.5" width="18" height="16" rx="2.5" />
      <path d="M3 9.5h18M8 2.5v4M16 2.5v4" />
    </svg>
  );
}

function ClockIcon({ className }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7.5v5l3 2" />
    </svg>
  );
}

function CheckIcon({ className }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="m8.5 12.5 2.5 2.5 4.5-5" />
    </svg>
  );
}

function UsersIcon({ className }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M16 19v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 17.5V19" />
      <circle cx="10" cy="8" r="3.2" />
      <path d="M20 19v-1.5a3.5 3.5 0 0 0-2.6-3.38M15.5 5.2a3.2 3.2 0 0 1 0 5.6" />
    </svg>
  );
}

function BoxIcon({ className }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M21 8.2 12 3.5 3 8.2v7.6L12 20.5l9-4.7V8.2Z" />
      <path d="M3 8.2 12 12.9l9-4.7M12 12.9v7.6" />
    </svg>
  );
}

function BoltIcon({ className }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M13 2 4.5 13.5H11l-1 8.5 8.5-11.5H12l1-8.5Z" />
    </svg>
  );
}

type StatCard = {
  label: string;
  value: number;
  icon: (props: IconProps) => ReactElement;
  accent: string;
};

function StatCardItem({ label, value, icon: Icon, accent }: StatCard) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">{label}</p>
        <span
          className={`flex h-9 w-9 items-center justify-center rounded-lg ${accent}`}
        >
          <Icon className="h-5 w-5" />
        </span>
      </div>
      <p className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
        {value}
      </p>
    </div>
  );
}

function RecentBookingsTable({ bookings }: { bookings: DashboardBooking[] }) {
  const t = useTranslations("Dashboard");
  const c = useTranslations("Common");

  if (bookings.length === 0) {
    return (
      <p className="py-8 text-center text-sm text-slate-500">
        {t("noBookings")}
      </p>
    );
  }

  return (
    <div className="-mx-2 overflow-x-auto">
      <table className="w-full min-w-[560px] border-collapse text-sm">
        <thead>
          <tr className="text-left text-xs uppercase tracking-wide text-slate-400">
            <th className="px-2 py-2 font-medium">{c("client")}</th>
            <th className="px-2 py-2 font-medium">{c("resource")}</th>
            <th className="px-2 py-2 font-medium">{c("dates")}</th>
            <th className="px-2 py-2 font-medium">{c("status")}</th>
            <th className="px-2 py-2 text-right font-medium">{c("amount")}</th>
          </tr>
        </thead>
        <tbody>
          {bookings.map((booking) => (
            <tr key={booking.id} className="border-t border-slate-100">
              <td className="px-2 py-3 font-medium text-slate-900">
                {booking.client?.name ?? "—"}
              </td>
              <td className="px-2 py-3 text-slate-600">
                {booking.resource?.name ?? "—"}
              </td>
              <td className="px-2 py-3 text-slate-600">
                {formatDate(booking.start_date)} –{" "}
                {formatDate(booking.end_date)}
              </td>
              <td className="px-2 py-3">
                <StatusBadge status={booking.status} />
              </td>
              <td className="px-2 py-3 text-right tabular-nums text-slate-600">
                {amountFormatter.format(Number(booking.total_price))}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function UpcomingList({ bookings }: { bookings: DashboardBooking[] }) {
  const t = useTranslations("Dashboard");
  const c = useTranslations("Common");

  if (bookings.length === 0) {
    return (
      <p className="py-8 text-center text-sm text-slate-500">
        {t("noUpcoming")}
      </p>
    );
  }

  return (
    <ul className="divide-y divide-slate-100">
      {bookings.map((booking) => (
        <li
          key={booking.id}
          className="flex items-start justify-between gap-3 py-3"
        >
          <div className="min-w-0">
            <p className="truncate font-medium text-slate-900">
              {booking.resource?.name ?? c("unassigned")}
            </p>
            <p className="mt-0.5 truncate text-sm text-slate-500">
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

export default async function DashboardData({
  token,
  userName,
}: {
  token: string;
  userName: string;
}) {
  const t = await getTranslations("Dashboard");
  let summary: DashboardSummary;

  try {
    summary = await getDashboardSummary(token);
  } catch (error) {
    if (
      error instanceof ApiError &&
      (error.status === 401 || error.status === 403)
    ) {
      redirect(`/${await getLocale()}/login`);
    }

    throw error;
  }

  const { tenant, stats, recent_bookings, upcoming_bookings } = summary;

  const companyName = tenant?.name ?? t("yourWorkspace");

  const cards: StatCard[] = [
    {
      label: t("totalBookings"),
      value: stats.total_bookings,
      icon: CalendarIcon,
      accent: "bg-indigo-50 text-indigo-600",
    },
    {
      label: t("upcomingBookings"),
      value: stats.upcoming_bookings,
      icon: ClockIcon,
      accent: "bg-sky-50 text-sky-600",
    },
    {
      label: t("completedBookings"),
      value: stats.completed_bookings,
      icon: CheckIcon,
      accent: "bg-emerald-50 text-emerald-600",
    },
    {
      label: t("totalClients"),
      value: stats.total_clients,
      icon: UsersIcon,
      accent: "bg-violet-50 text-violet-600",
    },
    {
      label: t("totalResources"),
      value: stats.total_resources,
      icon: BoxIcon,
      accent: "bg-amber-50 text-amber-600",
    },
  ];

  const quickActions: {
    label: string;
    icon: (props: IconProps) => ReactElement;
    href: string;
  }[] = [
    { label: t("newBooking"), icon: CalendarIcon, href: "/bookings" },
    { label: t("addClient"), icon: UsersIcon, href: "/clients" },
    { label: t("addResource"), icon: BoxIcon, href: "/resources" },
  ];

  return (
    <div className="space-y-8">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <p className="text-sm font-medium text-indigo-600">{companyName}</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
          {t("welcome", { name: userName })}
        </h1>
        <p className="mt-2 text-sm text-slate-500">{t("intro")}</p>
      </section>

      <section className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {cards.map((card) => (
          <StatCardItem key={card.label} {...card} />
        ))}
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center gap-2">
          <BoltIcon className="h-5 w-5 text-indigo-600" />
          <h2 className="text-lg font-semibold text-slate-900">
            {t("quickActions")}
          </h2>
        </div>
        <div className="flex flex-wrap gap-3">
          {quickActions.map((action) => (
            <Link
              key={action.label}
              href={action.href}
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-700"
            >
              <action.icon className="h-4 w-4" />
              {action.label}
            </Link>
          ))}
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-2 text-lg font-semibold text-slate-900">
            {t("recentBookings")}
          </h2>
          <RecentBookingsTable bookings={recent_bookings} />
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-2 text-lg font-semibold text-slate-900">
            {t("upcomingAppointments")}
          </h2>
          <UpcomingList bookings={upcoming_bookings} />
        </div>
      </section>
    </div>
  );
}
