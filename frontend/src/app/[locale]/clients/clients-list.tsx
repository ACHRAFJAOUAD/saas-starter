import { getTranslations } from "next-intl/server";

import type { Client } from "@/lib/clients";
import ClientRow from "./client-row";

export default async function ClientsList({
  clients,
  canManage,
}: {
  clients: Client[];
  canManage: boolean;
}) {
  const t = await getTranslations("Clients");
  const c = await getTranslations("Common");

  if (clients.length === 0) {
    return (
      <p className="py-8 text-center text-[13px] leading-[18px] text-light-on-surface-variant">
        {t("empty")}
      </p>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[560px] border-collapse">
        <thead>
          <tr>
            <th className="px-4 py-3 text-start text-[11px] font-medium leading-[14px] tracking-wide uppercase text-light-on-surface-variant">
              {c("name")}
            </th>
            <th className="px-4 py-3 text-start text-[11px] font-medium leading-[14px] tracking-wide uppercase text-light-on-surface-variant">
              {c("phone")}
            </th>
            <th className="px-4 py-3 text-start text-[11px] font-medium leading-[14px] tracking-wide uppercase text-light-on-surface-variant">
              {c("email")}
            </th>
            {canManage && (
              <th className="px-4 py-3 text-end text-[11px] font-medium leading-[14px] tracking-wide uppercase text-light-on-surface-variant">
                {c("actions")}
              </th>
            )}
          </tr>
        </thead>
        <tbody>
          {clients.map((client) => (
            <ClientRow key={client.id} client={client} canManage={canManage} />
          ))}
        </tbody>
      </table>
    </div>
  );
}
