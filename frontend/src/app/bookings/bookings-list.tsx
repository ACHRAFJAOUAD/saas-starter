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
  if (bookings.length === 0) {
    return (
      <p className="py-10 text-center text-sm text-slate-500">
        No bookings yet. Create the first one using the form.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[640px] border-collapse text-sm">
        <thead>
          <tr className="text-left text-xs uppercase tracking-wide text-slate-400">
            <th className="px-3 py-2 font-medium">Client</th>
            <th className="px-3 py-2 font-medium">Resource</th>
            <th className="px-3 py-2 font-medium">Dates</th>
            <th className="px-3 py-2 font-medium">
              {canManage ? "Status / Actions" : "Status"}
            </th>
            <th className="px-3 py-2 text-right font-medium">Amount</th>
          </tr>
        </thead>
        <tbody>
          {bookings.map((booking) => (
            <tr key={booking.id} className="border-t border-slate-100">
              <td className="px-3 py-3 font-medium text-slate-900">
                {booking.client?.name ?? "—"}
              </td>
              <td className="px-3 py-3 text-slate-600">
                {booking.resource?.name ?? "—"}
              </td>
              <td className="px-3 py-3 text-slate-600">
                {formatDate(booking.start_date)} –{" "}
                {formatDate(booking.end_date)}
              </td>
              <td className="px-3 py-3">
                {canManage ? (
                  <BookingRowActions
                    bookingId={booking.id}
                    status={booking.status}
                  />
                ) : (
                  <StatusBadge status={booking.status} />
                )}
              </td>
              <td className="px-3 py-3 text-right tabular-nums text-slate-600">
                {amountFormatter.format(Number(booking.total_price))}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
