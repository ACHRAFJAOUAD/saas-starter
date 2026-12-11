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
      <p className="py-10 text-center text-sm text-slate-500">{t("empty")}</p>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[560px] border-collapse text-sm">
        <thead>
          <tr className="text-left text-xs uppercase tracking-wide text-slate-400">
            <th className="px-3 py-2 font-medium">{c("name")}</th>
            <th className="px-3 py-2 font-medium">{c("phone")}</th>
            <th className="px-3 py-2 font-medium">{c("email")}</th>
            {canManage && (
              <th className="px-3 py-2 text-right font-medium">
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
