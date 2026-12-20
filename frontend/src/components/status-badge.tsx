import { useTranslations } from "next-intl";

import type { BookingStatus } from "@/lib/bookings";

const statusStyles: Record<BookingStatus, string> = {
  pending: "bg-warning-container text-on-warning-container",
  confirmed: "bg-success-container text-on-success-container",
  cancelled: "bg-light-error-container text-light-on-error-container",
  completed: "bg-neutral-badge-container text-on-neutral-badge-container",
};

export default function StatusBadge({ status }: { status: BookingStatus }) {
  const t = useTranslations("Status");

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${statusStyles[status]}`}
    >
      {t(status)}
    </span>
  );
}
