import { useTranslations } from "next-intl";

import type { TenantStatus } from "@/lib/platform";

const statusStyles: Record<TenantStatus, string> = {
  active: "bg-success-container text-on-success-container",
  suspended: "bg-light-error-container text-light-on-error-container",
};

export default function TenantStatusBadge({
  status,
}: {
  status: TenantStatus;
}) {
  const t = useTranslations("Tenants");

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium leading-[14px] ${statusStyles[status]}`}
    >
      {status === "active" ? t("statusActive") : t("statusSuspended")}
    </span>
  );
}
