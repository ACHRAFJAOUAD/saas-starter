import { getTranslations } from "next-intl/server";

import type { Resource } from "@/lib/resources";
import ResourceRow from "./resource-row";

export default async function ResourcesList({
  resources,
  canManage,
}: {
  resources: Resource[];
  canManage: boolean;
}) {
  const t = await getTranslations("Resources");
  const c = await getTranslations("Common");

  if (resources.length === 0) {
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
            <th className="px-3 py-2 font-medium">{c("status")}</th>
            <th className="px-3 py-2 text-right font-medium">
              {t("pricePerDay")}
            </th>
            {canManage && (
              <th className="px-3 py-2 text-right font-medium">
                {c("actions")}
              </th>
            )}
          </tr>
        </thead>
        <tbody>
          {resources.map((resource) => (
            <ResourceRow
              key={resource.id}
              resource={resource}
              canManage={canManage}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}
