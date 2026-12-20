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
    <div className="flex flex-col gap-6">
      <section className="flex flex-col gap-1">
        <h1 className="text-[24px] font-bold leading-8 tracking-tight text-light-on-surface font-headline">
          {t("title")}
        </h1>
        <p className="text-[14px] leading-5 text-light-on-surface-variant">
          {t("intro")}
        </p>
      </section>

      {canManage && (
        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex flex-col gap-4">
          <h2 className="text-[16px] font-semibold leading-6 text-light-on-surface font-headline">
            {t("newResource")}
          </h2>

          <ResourceForm />
        </section>
      )}

      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="text-[16px] font-semibold leading-6 text-light-on-surface font-headline">
            {t("allResources")}
          </h2>
          <span className="text-[11px] font-medium leading-[14px] text-light-on-surface-variant">
            {c("total", { count: resources.length })}
          </span>
        </div>

        <ResourcesList resources={resources} canManage={canManage} />
      </section>
    </div>
  );
}
