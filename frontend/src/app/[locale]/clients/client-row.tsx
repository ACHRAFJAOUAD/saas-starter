"use client";

import { useState, useTransition } from "react";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "react-toastify";

import type { Client } from "@/lib/clients";
import { deleteClientAction, updateClientAction } from "./actions";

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
          <input
            type="tel"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            aria-label={c("phone")}
            className={cellInputClass}
          />
          <FieldError message={fieldErrors.phone} />
        </td>

        <td className="px-3 py-3 align-top">
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            aria-label={c("email")}
            className={cellInputClass}
          />
          <FieldError message={fieldErrors.email} />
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
      <td className="px-3 py-3 font-medium text-slate-900">{client.name}</td>
      <td className="px-3 py-3 text-slate-600">{client.phone ?? "—"}</td>
      <td className="px-3 py-3 text-slate-600">{client.email ?? "—"}</td>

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
