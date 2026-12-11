import { getLocale, getTranslations } from "next-intl/server";
import { redirect } from "next/navigation";

import { ApiError } from "@/lib/api";
import { getResources, type Resource } from "@/lib/resources";
import ResourceForm from "./resource-form";
import ResourcesList from "./resources-list";

export default async function ResourcesData({
  token,
  canManage,
}: {
  token: string;
  canManage: boolean;
}) {
  const t = await getTranslations("Resources");
  const c = await getTranslations("Common");
  let resources: Resource[];

  try {
    resources = await getResources(token);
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

      {canManage && (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-lg font-semibold text-slate-900">
            {t("newResource")}
          </h2>

          <ResourceForm />
        </section>
      )}

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900">
            {t("allResources")}
          </h2>
          <span className="text-xs font-medium text-slate-400">
            {c("total", { count: resources.length })}
          </span>
        </div>

        <ResourcesList resources={resources} canManage={canManage} />
      </section>
    </div>
  );
}
