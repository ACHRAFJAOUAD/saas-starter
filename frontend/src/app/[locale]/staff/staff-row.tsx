"use client";

import { useState, useTransition } from "react";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "react-toastify";

import ConfirmDialog from "@/components/confirm-dialog";
import type { TeamMember } from "@/lib/users";
import { deleteStaffAction } from "./staff-actions";
import StaffEditDialog from "./staff-edit-dialog";

const deleteButtonClass =
  "inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface transition-colors hover:border-light-error hover:bg-light-error-container hover:text-light-on-error-container disabled:cursor-not-allowed disabled:opacity-60";

function StaffDeleteButton({ member }: { member: TeamMember }) {
  const c = useTranslations("Common");
  const t = useTranslations("Staff");
  const locale = useLocale();

  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  function handleConfirm() {
    startTransition(async () => {
      const result = await deleteStaffAction(locale, member.id);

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
        subject={member.name}
        confirmLabel={c("delete")}
        pending={isPending}
        onConfirm={handleConfirm}
      />
    </>
  );
}

function RoleBadge({ role }: { role: TeamMember["role"] }) {
  const r = useTranslations("Roles");

  return (
    <span className="inline-flex items-center rounded-full border border-light-outline-variant bg-light-surface-container-low px-2.5 py-0.5 text-[11px] font-medium leading-[14px] text-light-on-surface-variant capitalize">
      {r(role)}
    </span>
  );
}

export default function StaffRow({
  member,
  isSelf,
}: {
  member: TeamMember;
  isSelf: boolean;
}) {
  const t = useTranslations("Staff");

  return (
    <tr className="border-t border-light-outline-variant hover:bg-light-surface-container-low transition-colors">
      <td className="px-4 py-3 text-[14px] font-semibold leading-5 text-light-on-surface">
        <span className="inline-flex items-center gap-2">
          {member.name}
          {isSelf && (
            <span className="inline-flex items-center rounded-full bg-light-secondary-container px-2 py-0.5 text-[11px] font-medium leading-[14px] text-light-on-secondary-container">
              {t("you")}
            </span>
          )}
        </span>
      </td>
      <td className="px-4 py-3 text-[14px] leading-5 text-light-on-surface-variant">
        {member.email}
      </td>
      <td className="px-4 py-3">
        <RoleBadge role={member.role} />
      </td>

      <td className="px-4 py-3">
        <div className="flex items-center justify-end gap-1.5">
          {isSelf ? (
            <span
              className="material-symbols-outlined text-[18px] text-light-on-surface-variant"
              title={t("selfLocked")}
              aria-label={t("selfLocked")}
            >
              lock
            </span>
          ) : (
            <>
              <StaffEditDialog member={member} />
              <StaffDeleteButton member={member} />
            </>
          )}
        </div>
      </td>
    </tr>
  );
}
