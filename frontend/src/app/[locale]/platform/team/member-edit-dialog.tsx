"use client";

import { useCallback, useState, useTransition } from "react";
import type { FormEvent } from "react";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "react-toastify";

import Modal, { useModalClose } from "@/components/modal";
import PasswordInput from "@/components/password-input";
import { PLATFORM_ROLES, type PlatformRole } from "@/lib/permissions";
import type { PlatformMember } from "@/lib/platform";
import { updatePlatformMemberAction } from "./team-actions";

const inputClass =
  "w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2.5 text-[14px] leading-5 text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary outline-none transition-colors";

const selectClass =
  "w-full cursor-pointer rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2.5 text-[14px] leading-5 text-light-on-surface outline-none transition-colors focus:border-light-primary focus:ring-1 focus:ring-light-primary";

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

function PlatformMemberEditForm({ member }: { member: PlatformMember }) {
  const c = useTranslations("Common");
  const t = useTranslations("PlatformTeam");
  const r = useTranslations("Roles");
  const locale = useLocale();
  const closeModal = useModalClose();

  const [isPending, startTransition] = useTransition();
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const [name, setName] = useState(member.name);
  const [email, setEmail] = useState(member.email);
  const [role, setRole] = useState<PlatformRole>(member.platform_role);
  const [password, setPassword] = useState("");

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
      const result = await updatePlatformMemberAction(locale, member.id, {
        name,
        email,
        role,
        password,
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
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor={`member-name-${member.id}`} className={labelClass}>
            {c("name")} <span className="text-light-error">*</span>
          </label>
          <input
            id={`member-name-${member.id}`}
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

        <div>
          <label htmlFor={`member-email-${member.id}`} className={labelClass}>
            {c("email")} <span className="text-light-error">*</span>
          </label>
          <input
            id={`member-email-${member.id}`}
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

        <div>
          <label htmlFor={`member-role-${member.id}`} className={labelClass}>
            {t("role")} <span className="text-light-error">*</span>
          </label>
          <select
            id={`member-role-${member.id}`}
            value={role}
            onChange={(event) => {
              setRole(event.target.value as PlatformRole);
              clearError("role");
            }}
            className={selectClass}
          >
            {PLATFORM_ROLES.map((value) => (
              <option key={value} value={value}>
                {r(value)}
              </option>
            ))}
          </select>
          <FieldError message={fieldErrors.role} />
        </div>

        <div>
          <label
            htmlFor={`member-password-${member.id}`}
            className={labelClass}
          >
            {t("password")}{" "}
            <span className="font-normal text-light-on-surface-variant">
              ({t("passwordOptional")})
            </span>
          </label>
          <PasswordInput
            id={`member-password-${member.id}`}
            name={`member-password-${member.id}`}
            placeholder={t("passwordPlaceholder")}
            value={password}
            onChange={(value) => {
              setPassword(value);
              clearError("password");
            }}
            inputClassName={inputClass}
          />
          <p className="mt-1.5 text-[12px] leading-4 text-light-on-surface-variant">
            {t("passwordHint")}
          </p>
          <FieldError message={fieldErrors.password} />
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

export default function PlatformMemberEditDialog({
  member,
}: {
  member: PlatformMember;
}) {
  const c = useTranslations("Common");
  const t = useTranslations("PlatformTeam");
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
        <PlatformMemberEditForm member={member} />
      </Modal>
    </>
  );
}
