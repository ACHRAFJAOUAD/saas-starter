"use client";

import { useState, useTransition } from "react";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "react-toastify";

import ConfirmDialog from "@/components/confirm-dialog";
import TenantStatusBadge from "@/components/tenant-status-badge";
import { Link } from "@/i18n/navigation";
import { hasPlatformPermission } from "@/lib/permissions";
import type { PlatformTenant, TenantStatus } from "@/lib/platform";
import { deleteTenantAction, setTenantStatusAction } from "./tenant-actions";
import TenantEditDialog from "./tenant-edit-dialog";

const iconButtonClass =
  "inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface transition-colors hover:bg-light-surface-container-low disabled:cursor-not-allowed disabled:opacity-60";

const deleteButtonClass =
  "inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface transition-colors hover:border-light-error hover:bg-light-error-container hover:text-light-on-error-container disabled:cursor-not-allowed disabled:opacity-60";

function formatDate(value: string | null): string {
  if (!value) {
    return "—";
  }

  const [year, month, day] = value.slice(0, 10).split("-");

  return year && month && day ? `${day}/${month}/${year}` : value;
}

function TenantDeleteButton({ tenant }: { tenant: PlatformTenant }) {
  const c = useTranslations("Common");
  const t = useTranslations("Tenants");
  const locale = useLocale();

  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  function handleConfirm() {
    startTransition(async () => {
      const result = await deleteTenantAction(locale, tenant.id);

      if (result.status === "error") {
        toast.error(result.message);
        return;
      }

      toast.success(result.message);
      setOpen(false);
    });
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={c("delete")}
        title={c("delete")}
        className={deleteButtonClass}
      >
        <span
          className="material-symbols-outlined text-[18px]"
          aria-hidden="true"
        >
          delete
        </span>
      </button>

      <ConfirmDialog
        open={open}
        onClose={() => setOpen(false)}
        title={t("deleteTitle")}
        subject={tenant.name}
        confirmLabel={c("delete")}
        pending={isPending}
        onConfirm={handleConfirm}
      />
    </>
  );
}

function TenantStatusButton({ tenant }: { tenant: PlatformTenant }) {
  const t = useTranslations("Tenants");
  const locale = useLocale();

  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  function changeStatus(status: TenantStatus) {
    startTransition(async () => {
      const result = await setTenantStatusAction(locale, tenant.id, status);

      if (result.status === "error") {
        toast.error(result.message);
        return;
      }

      toast.success(result.message);
      setOpen(false);
    });
  }

  if (tenant.status === "suspended") {
    return (
      <button
        type="button"
        onClick={() => changeStatus("active")}
        disabled={isPending}
        aria-label={t("activate")}
        title={t("activate")}
        className={iconButtonClass}
      >
        <span
          className="material-symbols-outlined text-[18px]"
          aria-hidden="true"
        >
          check_circle
        </span>
      </button>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={t("suspend")}
        title={t("suspend")}
        className={iconButtonClass}
      >
        <span
          className="material-symbols-outlined text-[18px]"
          aria-hidden="true"
        >
          block
        </span>
      </button>

      <ConfirmDialog
        open={open}
        onClose={() => setOpen(false)}
        title={t("suspendTitle")}
        subject={tenant.name}
        confirmLabel={t("suspend")}
        pending={isPending}
        description={t("suspendConfirm", { name: tenant.name })}
        onConfirm={() => changeStatus("suspended")}
      />
    </>
  );
}

export default function TenantRow({
  tenant,
  platformPermissions,
}: {
  tenant: PlatformTenant;
  platformPermissions: string[];
}) {
  const t = useTranslations("Tenants");

  const canUpdate = hasPlatformPermission(
    platformPermissions,
    "tenants.update",
  );
  const canDelete = hasPlatformPermission(
    platformPermissions,
    "tenants.delete",
  );

  return (
    <tr className="border-t border-light-outline-variant hover:bg-light-surface-container-low transition-colors">
      <td className="px-4 py-3">
        <Link
          href={`/platform/tenants/${tenant.id}`}
          className="flex flex-col transition-colors hover:text-light-primary"
        >
          <span className="text-[14px] font-semibold leading-5 text-light-on-surface">
            {tenant.name}
          </span>
          <span className="font-mono text-[12px] leading-4 text-light-on-surface-variant">
            {tenant.slug}
          </span>
        </Link>
      </td>
      <td className="px-4 py-3">
        <TenantStatusBadge status={tenant.status} />
      </td>
      <td className="px-4 py-3 text-end text-[14px] leading-5 text-light-on-surface-variant tabular-nums">
        {tenant.users_count}
      </td>
      <td className="px-4 py-3 text-end text-[14px] leading-5 text-light-on-surface-variant tabular-nums">
        {tenant.clients_count}
      </td>
      <td className="px-4 py-3 text-end text-[14px] leading-5 text-light-on-surface-variant tabular-nums">
        {tenant.resources_count}
      </td>
      <td className="px-4 py-3 text-end text-[14px] leading-5 text-light-on-surface-variant tabular-nums">
        {tenant.bookings_count}
      </td>
      <td className="px-4 py-3 text-[14px] leading-5 text-light-on-surface-variant tabular-nums">
        {formatDate(tenant.created_at)}
      </td>

      <td className="px-4 py-3">
        <div className="flex items-center justify-end gap-1.5">
          <Link
            href={`/platform/tenants/${tenant.id}`}
            aria-label={t("viewDetail")}
            title={t("viewDetail")}
            className={iconButtonClass}
          >
            <span
              className="material-symbols-outlined text-[18px]"
              aria-hidden="true"
            >
              visibility
            </span>
          </Link>

          {canUpdate && <TenantEditDialog tenant={tenant} />}
          {canUpdate && <TenantStatusButton tenant={tenant} />}
          {canDelete && <TenantDeleteButton tenant={tenant} />}
        </div>
      </td>
    </tr>
  );
}
