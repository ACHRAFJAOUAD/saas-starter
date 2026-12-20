import { useTranslations } from "next-intl";

import StatusBadge from "@/components/status-badge";
import type { BookingRecord } from "@/lib/bookings";
import BookingRowActions from "./booking-row-actions";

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

export default function BookingsList({
  bookings,
  canManage,
}: {
  bookings: BookingRecord[];
  canManage: boolean;
}) {
  const t = useTranslations("Bookings");
  const c = useTranslations("Common");

  if (bookings.length === 0) {
    return (
      <p className="py-10 text-center text-[14px] leading-5 text-light-on-surface-variant">
        {t("empty")}
      </p>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[640px] border-collapse text-[14px]">
        <thead>
          <tr className="text-start">
            <th className="px-4 py-3 text-start text-[11px] font-medium leading-[14px] tracking-wide uppercase text-light-on-surface-variant">
              {c("client")}
            </th>
            <th className="px-4 py-3 text-start text-[11px] font-medium leading-[14px] tracking-wide uppercase text-light-on-surface-variant">
              {c("resource")}
            </th>
            <th className="px-4 py-3 text-start text-[11px] font-medium leading-[14px] tracking-wide uppercase text-light-on-surface-variant">
              {c("dates")}
            </th>
            <th className="px-4 py-3 text-start text-[11px] font-medium leading-[14px] tracking-wide uppercase text-light-on-surface-variant">
              {canManage ? t("statusActions") : c("status")}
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
              className="border-t border-light-outline-variant hover:bg-light-surface-container-low transition-colors"
            >
              <td className="px-4 py-3 text-[14px] font-medium leading-5 text-light-on-surface">
                {booking.client?.name ?? "—"}
              </td>
              <td className="px-4 py-3 text-[14px] leading-5 text-light-on-surface-variant">
                {booking.resource?.name ?? "—"}
              </td>
              <td className="px-4 py-3 text-[14px] leading-5 text-light-on-surface-variant font-mono tabular-nums">
                {formatDate(booking.start_date)} –{" "}
                {formatDate(booking.end_date)}
              </td>
              <td className="px-4 py-3">
                {canManage ? (
                  <BookingRowActions
                    bookingId={booking.id}
                    status={booking.status}
                  />
                ) : (
                  <StatusBadge status={booking.status} />
                )}
              </td>
              <td className="px-4 py-3 text-end text-[14px] leading-5 text-light-on-surface-variant font-mono tabular-nums">
                {amountFormatter.format(Number(booking.total_price))}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
