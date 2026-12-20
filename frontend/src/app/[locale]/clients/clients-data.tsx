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
    <main className="flex-1 p-6 lg:p-8 max-w-[1440px] w-full mx-auto flex flex-col gap-6">
      {/* Page header */}
      <div className="flex flex-col gap-1">
        <h1 className="text-[24px] font-bold leading-8 tracking-tight text-light-on-surface font-headline">
          {t("title")}
        </h1>
        <p className="text-[14px] leading-5 text-light-on-surface-variant">
          {t("intro")}
        </p>
      </div>

      {/* New client form */}
      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex flex-col gap-4">
        <h2 className="text-[16px] font-semibold leading-6 text-light-on-surface font-headline">
          {t("newClient")}
        </h2>

        <ClientForm />
      </section>

      {/* All clients */}
      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="text-[16px] font-semibold leading-6 text-light-on-surface font-headline">
            {t("allClients")}
          </h2>
          <span className="text-[12px] font-medium leading-4 text-light-on-surface-variant tabular-nums">
            {c("total", { count: clients.length })}
          </span>
        </div>

        <ClientsList clients={clients} canManage={canManage} />
      </section>
    </main>
  );
}
