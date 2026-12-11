import { useTranslations } from "next-intl";

import type { BookingStatus } from "@/lib/bookings";

const statusStyles: Record<BookingStatus, string> = {
  pending: "border-amber-200 bg-amber-50 text-amber-700",
  confirmed: "border-emerald-200 bg-emerald-50 text-emerald-700",
  cancelled: "border-red-200 bg-red-50 text-red-700",
  completed: "border-slate-200 bg-slate-100 text-slate-600",
};

export default function StatusBadge({ status }: { status: BookingStatus }) {
  const t = useTranslations("Status");

  return (
    <span
      className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium ${statusStyles[status]}`}
    >
      {t(status)}
    </span>
  );
}
