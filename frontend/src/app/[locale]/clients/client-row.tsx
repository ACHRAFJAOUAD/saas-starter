"use client";

import { useState, useTransition } from "react";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "react-toastify";

import ConfirmDialog from "@/components/confirm-dialog";
import type { Client } from "@/lib/clients";
import { deleteClientAction } from "./actions";
import ClientEditDialog from "./client-edit-dialog";

const deleteButtonClass =
  "inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface transition-colors hover:border-light-error hover:bg-light-error-container hover:text-light-on-error-container disabled:cursor-not-allowed disabled:opacity-60";

function ClientDeleteButton({ client }: { client: Client }) {
  const c = useTranslations("Common");
  const t = useTranslations("Clients");
  const locale = useLocale();

  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  function handleConfirm() {
    startTransition(async () => {
      const result = await deleteClientAction(locale, client.id);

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
        subject={client.name}
        confirmLabel={c("delete")}
        pending={isPending}
        onConfirm={handleConfirm}
      />
    </>
  );
}

export default function ClientRow({
  client,
  canUpdate,
  canDelete,
}: {
  client: Client;
  canUpdate: boolean;
  canDelete: boolean;
}) {
  const showActions = canUpdate || canDelete;

  return (
    <tr className="border-t border-light-outline-variant hover:bg-light-surface-container-low transition-colors">
      <td className="px-4 py-3 text-[14px] font-semibold leading-5 text-light-on-surface">
        {client.name}
      </td>
      <td className="px-4 py-3 text-[14px] leading-5 text-light-on-surface-variant">
        {client.phone ?? "—"}
      </td>
      <td className="px-4 py-3 text-[14px] leading-5 text-light-on-surface-variant">
        {client.email ?? "—"}
      </td>

      {showActions && (
        <td className="px-4 py-3">
          <div className="flex items-center justify-end gap-1.5">
            {canUpdate && <ClientEditDialog client={client} />}
            {canDelete && <ClientDeleteButton client={client} />}
          </div>
        </td>
      )}
    </tr>
  );
}
