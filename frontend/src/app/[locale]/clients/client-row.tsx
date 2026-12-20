"use client";

import { useState, useTransition } from "react";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "react-toastify";

import type { Client } from "@/lib/clients";
import { deleteClientAction, updateClientAction } from "./actions";

const cellInputClass =
  "w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-2.5 py-1.5 text-[14px] leading-5 text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary outline-none transition-colors";

const saveButtonClass =
  "inline-flex items-center justify-center px-2.5 py-1.5 rounded bg-light-primary text-light-on-primary text-[12px] font-medium leading-4 hover:bg-light-primary-container transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed";

const ghostButtonClass =
  "inline-flex items-center justify-center px-2.5 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface text-[12px] font-medium leading-4 hover:bg-light-surface-container-low transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed";

const dangerButtonClass =
  "inline-flex items-center justify-center px-2.5 py-1.5 rounded border border-light-error text-light-error text-[12px] font-medium leading-4 hover:bg-light-error-container transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed";

function FieldError({ message }: { message?: string }) {
  if (!message) {
    return null;
  }

  return (
    <p className="mt-1 text-[12px] leading-4 text-light-error">{message}</p>
  );
}

export default function ClientRow({
  client,
  canManage,
}: {
  client: Client;
  canManage: boolean;
}) {
  const c = useTranslations("Common");
  const locale = useLocale();

  const [isPending, startTransition] = useTransition();
  const [editing, setEditing] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const [name, setName] = useState(client.name);
  const [phone, setPhone] = useState(client.phone ?? "");
  const [email, setEmail] = useState(client.email ?? "");

  function resetEdits() {
    setName(client.name);
    setPhone(client.phone ?? "");
    setEmail(client.email ?? "");
    setFieldErrors({});
  }

  function handleCancel() {
    resetEdits();
    setEditing(false);
  }

  function handleSave() {
    setFieldErrors({});

    startTransition(async () => {
      const result = await updateClientAction(locale, client.id, {
        name,
        phone,
        email,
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
      const result = await deleteClientAction(locale, client.id);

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
      <tr className="border-t border-light-outline-variant hover:bg-light-surface-container-low transition-colors">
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
          <input
            type="tel"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            aria-label={c("phone")}
            className={cellInputClass}
          />
          <FieldError message={fieldErrors.phone} />
        </td>

        <td className="px-4 py-3 align-top">
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            aria-label={c("email")}
            className={cellInputClass}
          />
          <FieldError message={fieldErrors.email} />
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
      <td className="px-4 py-3 text-[14px] font-semibold leading-5 text-light-on-surface">
        {client.name}
      </td>
      <td className="px-4 py-3 text-[14px] leading-5 text-light-on-surface-variant">
        {client.phone ?? "—"}
      </td>
      <td className="px-4 py-3 text-[14px] leading-5 text-light-on-surface-variant">
        {client.email ?? "—"}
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
                className={dangerButtonClass}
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
