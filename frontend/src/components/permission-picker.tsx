"use client";

import { useTranslations } from "next-intl";

import {
  PERMISSION_ACTIONS,
  PERMISSION_MODULES,
  type Permission,
} from "@/lib/permissions";

/**
 * Permission matrix (modules × actions) used when creating or editing a team
 * member. Checkboxes carry `name="permissions"` so the create form can submit
 * the selection straight through the FormData.
 */
export default function PermissionPicker({
  value,
  onChange,
  disabled = false,
}: {
  value: readonly Permission[];
  onChange: (next: Permission[]) => void;
  disabled?: boolean;
}) {
  const t = useTranslations("Permissions");

  function toggle(permission: Permission) {
    onChange(
      value.includes(permission)
        ? value.filter((item) => item !== permission)
        : [...value, permission],
    );
  }

  return (
    <div className="overflow-hidden rounded border border-light-outline-variant">
      <table className="w-full border-collapse text-[13px]">
        <thead>
          <tr className="bg-light-surface-container-low">
            <th className="px-3 py-2 text-start text-[11px] font-medium leading-[14px] tracking-wide uppercase text-light-on-surface-variant">
              {t("module")}
            </th>
            {PERMISSION_ACTIONS.map((action) => (
              <th
                key={action}
                className="px-3 py-2 text-center text-[11px] font-medium leading-[14px] tracking-wide uppercase text-light-on-surface-variant"
              >
                {t(action)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {PERMISSION_MODULES.map((module) => (
            <tr key={module} className="border-t border-light-outline-variant">
              <td className="px-3 py-2 text-[13px] font-medium leading-[18px] text-light-on-surface">
                {t(module)}
              </td>
              {PERMISSION_ACTIONS.map((action) => {
                const permission = `${module}.${action}` as Permission;

                return (
                  <td key={action} className="px-3 py-2 text-center">
                    <input
                      type="checkbox"
                      name="permissions"
                      value={permission}
                      checked={value.includes(permission)}
                      onChange={() => toggle(permission)}
                      disabled={disabled}
                      aria-label={`${t(module)} ${t(action)}`}
                      className="h-4 w-4 cursor-pointer accent-light-primary disabled:cursor-not-allowed disabled:opacity-60"
                    />
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
