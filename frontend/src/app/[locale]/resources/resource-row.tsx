"use client";

import { useState, useTransition } from "react";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "react-toastify";

import ConfirmDialog from "@/components/confirm-dialog";
import type { Resource, ResourceStatus } from "@/lib/resources";
import { deleteResourceAction } from "./actions";
import ResourceEditDialog from "./resource-edit-dialog";

const statusStyles: Record<ResourceStatus, string> = {
  available: "bg-success-container text-on-success-container",
  maintenance: "bg-warning-container text-on-warning-container",
};

const deleteButtonClass =
  "inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface transition-colors hover:border-light-error hover:bg-light-error-container hover:text-light-on-error-container disabled:cursor-not-allowed disabled:opacity-60";

function ResourceDeleteButton({ resource }: { resource: Resource }) {
  const c = useTranslations("Common");
  const t = useTranslations("Resources");
  const locale = useLocale();

  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  function handleConfirm() {
    startTransition(async () => {
      const result = await deleteResourceAction(locale, resource.id);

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
        subject={resource.name}
        confirmLabel={c("delete")}
        pending={isPending}
        onConfirm={handleConfirm}
      />
    </>
  );
}

export default function ResourceRow({
  resource,
  canUpdate,
  canDelete,
}: {
  resource: Resource;
  canUpdate: boolean;
  canDelete: boolean;
}) {
  const s = useTranslations("Status");
  const locale = useLocale();
  const showActions = canUpdate || canDelete;
  const priceFormatter = new Intl.NumberFormat(`${locale}-u-nu-latn`, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  return (
    <tr className="border-t border-light-outline-variant hover:bg-light-surface-container-low transition-colors">
      <td className="px-4 py-3 text-[14px] font-medium leading-5 text-light-on-surface">
        {resource.name}
      </td>

      <td className="px-4 py-3">
        <span
          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium leading-[14px] ${statusStyles[resource.status]}`}
        >
          {s(resource.status)}
        </span>
      </td>

      <td className="px-4 py-3 text-end text-[14px] font-mono leading-5 text-light-on-surface-variant tabular-nums">
        {priceFormatter.format(Number(resource.price_per_day))}
      </td>

      {showActions && (
        <td className="px-4 py-3">
          <div className="flex items-center justify-end gap-1.5">
            {canUpdate && <ResourceEditDialog resource={resource} />}
            {canDelete && <ResourceDeleteButton resource={resource} />}
          </div>
        </td>
      )}
    </tr>
  );
}
