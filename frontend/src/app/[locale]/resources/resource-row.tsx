"use client";

import { useState, useTransition } from "react";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "react-toastify";

import type { Resource, ResourceStatus } from "@/lib/resources";
import { deleteResourceAction, updateResourceAction } from "./actions";

const statusStyles: Record<ResourceStatus, string> = {
  available: "border-emerald-200 bg-emerald-50 text-emerald-700",
  maintenance: "border-amber-200 bg-amber-50 text-amber-700",
};

const cellInputClass =
  "w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100";

const saveButtonClass =
  "cursor-pointer rounded-lg bg-indigo-600 px-2.5 py-1.5 text-xs font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60";

const ghostButtonClass =
  "cursor-pointer rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60";

const dangerButtonClass =
  "cursor-pointer rounded-lg bg-red-600 px-2.5 py-1.5 text-xs font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60";

function FieldError({ message }: { message?: string }) {
  if (!message) {
    return null;
  }

  return <p className="mt-1 text-xs text-red-600">{message}</p>;
}

export default function ResourceRow({
  resource,
  canManage,
}: {
  resource: Resource;
  canManage: boolean;
}) {
  const c = useTranslations("Common");
  const s = useTranslations("Status");
  const t = useTranslations("Resources");
  const locale = useLocale();
  const priceFormatter = new Intl.NumberFormat(`${locale}-u-nu-latn`, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  const [isPending, startTransition] = useTransition();
  const [editing, setEditing] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const [name, setName] = useState(resource.name);
  const [price, setPrice] = useState(resource.price_per_day);
  const [status, setStatus] = useState<ResourceStatus>(resource.status);

  function resetEdits() {
    setName(resource.name);
    setPrice(resource.price_per_day);
    setStatus(resource.status);
    setFieldErrors({});
  }

  function handleCancel() {
    resetEdits();
    setEditing(false);
  }

  function handleSave() {
    setFieldErrors({});

    startTransition(async () => {
      const result = await updateResourceAction(locale, resource.id, {
        name,
        price,
        status,
      });

      if (result.status === "error") {
        setFieldErrors(result.fieldErrors);
        toast.error(result.message);
        return;
      }

      toast.success(result.message);
      setEditing(false);
    });
  }

  function handleDelete() {
    startTransition(async () => {
      const result = await deleteResourceAction(locale, resource.id);

      if (result.status === "error") {
        toast.error(result.message);
        setConfirming(false);
        return;
      }

      toast.success(result.message);
    });
  }

  if (editing) {
    return (
      <tr className="border-t border-slate-100">
        <td className="px-3 py-3 align-top">
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            aria-label={c("name")}
            className={cellInputClass}
          />
          <FieldError message={fieldErrors.name} />
        </td>

        <td className="px-3 py-3 align-top">
          <select
            value={status}
            onChange={(event) =>
              setStatus(event.target.value as ResourceStatus)
            }
            aria-label={c("status")}
            className={cellInputClass}
          >
            <option value="available">{s("available")}</option>
            <option value="maintenance">{s("maintenance")}</option>
          </select>
          <FieldError message={fieldErrors.status} />
        </td>

        <td className="px-3 py-3 align-top">
          <input
            type="number"
            min="0"
            step="0.01"
            value={price}
            onChange={(event) => setPrice(event.target.value)}
            aria-label={t("pricePerDay")}
            className={`${cellInputClass} text-right`}
          />
          <FieldError message={fieldErrors.price_per_day} />
        </td>

        <td className="px-3 py-3">
          <div className="flex items-center justify-end gap-1.5">
            <button
              type="button"
              onClick={handleSave}
              disabled={isPending}
              className={saveButtonClass}
            >
              {isPending ? c("saving") : c("save")}
            </button>

            <button
              type="button"
              onClick={handleCancel}
              disabled={isPending}
              className={ghostButtonClass}
            >
              {c("cancel")}
            </button>
          </div>
        </td>
      </tr>
    );
  }

  return (
    <tr className="border-t border-slate-100">
      <td className="px-3 py-3 font-medium text-slate-900">{resource.name}</td>

      <td className="px-3 py-3">
        <span
          className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium ${statusStyles[resource.status]}`}
        >
          {s(resource.status)}
        </span>
      </td>

      <td className="px-3 py-3 text-right tabular-nums text-slate-600">
        {priceFormatter.format(Number(resource.price_per_day))}
      </td>

      {canManage && (
        <td className="px-3 py-3">
          {confirming ? (
            <div className="flex items-center justify-end gap-1.5">
              <button
                type="button"
                onClick={handleDelete}
                disabled={isPending}
                className={dangerButtonClass}
              >
                {isPending ? c("deleting") : c("confirm")}
              </button>

              <button
                type="button"
                onClick={() => setConfirming(false)}
                disabled={isPending}
                className={ghostButtonClass}
              >
                {c("cancel")}
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-end gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setFieldErrors({});
                  setEditing(true);
                }}
                disabled={isPending}
                className={ghostButtonClass}
              >
                {c("edit")}
              </button>

              <button
                type="button"
                onClick={() => setConfirming(true)}
                disabled={isPending}
                className="cursor-pointer rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:border-red-300 hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {c("delete")}
              </button>
            </div>
          )}
        </td>
      )}
    </tr>
  );
}
