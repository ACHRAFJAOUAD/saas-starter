"use client";

import { useState, useTransition } from "react";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "react-toastify";

import type { Resource, ResourceStatus } from "@/lib/resources";
import { deleteResourceAction, updateResourceAction } from "./actions";

const statusStyles: Record<ResourceStatus, string> = {
  available: "bg-success-container text-on-success-container",
  maintenance: "bg-warning-container text-on-warning-container",
};

const cellInputClass =
  "w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-2.5 py-1.5 text-[14px] leading-5 text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary outline-none transition-colors";

const saveButtonClass =
  "inline-flex items-center justify-center gap-2 rounded bg-light-primary px-2.5 py-1.5 text-[12px] font-medium leading-4 text-light-on-primary hover:bg-light-primary-container transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed";

const ghostButtonClass =
  "inline-flex items-center justify-center gap-2 rounded border border-light-outline-variant bg-light-surface-container-lowest px-2.5 py-1.5 text-[12px] font-medium leading-4 text-light-on-surface hover:bg-light-surface-container-low transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed";

const dangerButtonClass =
  "inline-flex items-center justify-center gap-2 rounded bg-light-error px-2.5 py-1.5 text-[12px] font-medium leading-4 text-light-on-error hover:bg-light-error-container hover:text-light-on-error-container transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed";

function FieldError({ message }: { message?: string }) {
  if (!message) {
    return null;
  }

  return (
    <p className="mt-1 text-[12px] leading-4 text-light-error">{message}</p>
  );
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
      <tr className="border-t border-light-outline-variant">
        <td className="px-4 py-3 align-top">
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            aria-label={c("name")}
            className={cellInputClass}
          />
          <FieldError message={fieldErrors.name} />
        </td>

        <td className="px-4 py-3 align-top">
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

        <td className="px-4 py-3 align-top">
          <input
            type="number"
            min="0"
            step="0.01"
            value={price}
            onChange={(event) => setPrice(event.target.value)}
            aria-label={t("pricePerDay")}
            className={`${cellInputClass} text-end`}
          />
          <FieldError message={fieldErrors.price_per_day} />
        </td>

        <td className="px-4 py-3">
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

      {canManage && (
        <td className="px-4 py-3">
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
                className="inline-flex items-center justify-center gap-2 rounded border border-light-outline-variant bg-light-surface-container-lowest px-2.5 py-1.5 text-[12px] font-medium leading-4 text-light-on-surface hover:border-light-error hover:bg-light-error-container hover:text-light-on-error-container transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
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
