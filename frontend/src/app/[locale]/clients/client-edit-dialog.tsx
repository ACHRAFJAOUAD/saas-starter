"use client";

import { useCallback, useState, useTransition } from "react";
import type { FormEvent } from "react";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "react-toastify";

import Modal, { useModalClose } from "@/components/modal";
import type { Client } from "@/lib/clients";
import { updateClientAction } from "./actions";

const inputClass =
  "w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2.5 text-[14px] leading-5 text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary outline-none transition-colors";

const labelClass =
  "mb-1.5 block text-[12px] font-medium leading-4 text-light-on-surface-variant";

const triggerClass =
  "inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface transition-colors hover:bg-light-surface-container-low disabled:cursor-not-allowed disabled:opacity-60";

const ghostButtonClass =
  "cursor-pointer rounded border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2 text-[13px] font-medium leading-5 text-light-on-surface transition-colors hover:bg-light-surface-container-low disabled:cursor-not-allowed disabled:opacity-60";

const saveButtonClass =
  "inline-flex cursor-pointer items-center justify-center gap-2 rounded bg-light-primary px-4 py-2 text-[13px] font-medium leading-5 text-light-on-primary transition-colors hover:bg-light-primary-container disabled:cursor-not-allowed disabled:opacity-60";

function FieldError({ message }: { message?: string }) {
  if (!message) {
    return null;
  }

  return (
    <p className="mt-1.5 text-[12px] leading-4 text-light-error">{message}</p>
  );
}

function ClientEditForm({ client }: { client: Client }) {
  const c = useTranslations("Common");
  const t = useTranslations("Clients");
  const locale = useLocale();
  const closeModal = useModalClose();

  const [isPending, startTransition] = useTransition();
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const [name, setName] = useState(client.name);
  const [phone, setPhone] = useState(client.phone ?? "");
  const [email, setEmail] = useState(client.email ?? "");

  function clearError(field: string) {
    setFieldErrors((prev) => {
      if (!prev[field]) {
        return prev;
      }

      const next = { ...prev };
      delete next[field];
      return next;
    });
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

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
      closeModal();
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor={`client-name-${client.id}`} className={labelClass}>
          {c("name")} <span className="text-light-error">*</span>
        </label>
        <input
          id={`client-name-${client.id}`}
          type="text"
          value={name}
          onChange={(event) => {
            setName(event.target.value);
            clearError("name");
          }}
          placeholder={t("namePlaceholder")}
          className={inputClass}
        />
        <FieldError message={fieldErrors.name} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor={`client-phone-${client.id}`} className={labelClass}>
            {c("phone")}
          </label>
          <input
            id={`client-phone-${client.id}`}
            type="tel"
            value={phone}
            onChange={(event) => {
              setPhone(event.target.value);
              clearError("phone");
            }}
            placeholder={t("phonePlaceholder")}
            className={inputClass}
          />
          <FieldError message={fieldErrors.phone} />
        </div>

        <div>
          <label htmlFor={`client-email-${client.id}`} className={labelClass}>
            {c("email")}
          </label>
          <input
            id={`client-email-${client.id}`}
            type="email"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              clearError("email");
            }}
            placeholder={t("emailPlaceholder")}
            className={inputClass}
          />
          <FieldError message={fieldErrors.email} />
        </div>
      </div>

      <div className="flex items-center justify-end gap-2 pt-1">
        <button
          type="button"
          onClick={closeModal}
          disabled={isPending}
          className={ghostButtonClass}
        >
          {c("cancel")}
        </button>

        <button type="submit" disabled={isPending} className={saveButtonClass}>
          <span
            className="material-symbols-outlined text-[18px]"
            aria-hidden="true"
          >
            check
          </span>
          {isPending ? c("saving") : c("save")}
        </button>
      </div>
    </form>
  );
}

export default function ClientEditDialog({ client }: { client: Client }) {
  const c = useTranslations("Common");
  const t = useTranslations("Clients");
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={c("edit")}
        title={c("edit")}
        className={triggerClass}
      >
        <span
          className="material-symbols-outlined text-[18px]"
          aria-hidden="true"
        >
          edit
        </span>
      </button>

      <Modal open={open} onClose={close} title={t("editTitle")}>
        <ClientEditForm client={client} />
      </Modal>
    </>
  );
}
