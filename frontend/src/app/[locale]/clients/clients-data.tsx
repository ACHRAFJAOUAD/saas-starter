import { getLocale, getTranslations } from "next-intl/server";
import { redirect } from "next/navigation";

import { ApiError } from "@/lib/api";
import { type Client, getClients } from "@/lib/clients";
import ClientForm from "./client-form";
import ClientsList from "./clients-list";

export default async function ClientsData({
  token,
  canManage,
}: {
  token: string;
  canManage: boolean;
}) {
  const t = await getTranslations("Clients");
  const c = await getTranslations("Common");
  let clients: Client[];

  try {
    clients = await getClients(token);
  } catch (error) {
    if (
      error instanceof ApiError &&
      (error.status === 401 || error.status === 403)
    ) {
      redirect(`/${await getLocale()}/login`);
    }

    throw error;
  }

  return (
    <div className="space-y-8">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          {t("title")}
        </h1>
        <p className="mt-2 text-sm text-slate-500">{t("intro")}</p>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold text-slate-900">
          {t("newClient")}
        </h2>

        <ClientForm />
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900">
            {t("allClients")}
          </h2>
          <span className="text-xs font-medium text-slate-400">
            {c("total", { count: clients.length })}
          </span>
        </div>

        <ClientsList clients={clients} canManage={canManage} />
      </section>
    </div>
  );
}
