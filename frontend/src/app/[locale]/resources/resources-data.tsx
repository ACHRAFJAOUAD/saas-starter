import { getLocale, getTranslations } from "next-intl/server";
import { redirect } from "next/navigation";

import { ApiError } from "@/lib/api";
import { sessionExpiredHref } from "@/lib/session-redirect";
import { getResources, type Resource } from "@/lib/resources";
import CreateDialog from "@/components/create-dialog";
import ResourceForm from "./resource-form";
import ResourcesList from "./resources-list";

export default async function ResourcesData({
  token,
  canCreate,
  canUpdate,
  canDelete,
}: {
  token: string;
  canCreate: boolean;
  canUpdate: boolean;
  canDelete: boolean;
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
      redirect(sessionExpiredHref(await getLocale()));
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

      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-[16px] font-semibold leading-6 text-light-on-surface font-headline">
            {t("allResources")}
          </h2>
          <div className="flex items-center gap-3">
            <span className="text-[11px] font-medium leading-[14px] text-light-on-surface-variant">
              {c("total", { count: resources.length })}
            </span>
            {canCreate && (
              <CreateDialog label={t("newResource")} title={t("newResource")}>
                <ResourceForm />
              </CreateDialog>
            )}
          </div>
        </div>

        <ResourcesList
          resources={resources}
          canUpdate={canUpdate}
          canDelete={canDelete}
        />
      </section>
    </div>
  );
}
