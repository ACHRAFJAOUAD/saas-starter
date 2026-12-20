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
      <p className="py-8 text-center text-[13px] text-light-on-surface-variant">
        {t("empty")}
      </p>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[560px] border-collapse">
        <thead>
          <tr>
            <th className="px-4 py-3 text-[11px] font-medium leading-[14px] tracking-wide uppercase text-light-on-surface-variant">
              {c("name")}
            </th>
            <th className="px-4 py-3 text-[11px] font-medium leading-[14px] tracking-wide uppercase text-light-on-surface-variant">
              {c("status")}
            </th>
            <th className="px-4 py-3 text-end text-[11px] font-medium leading-[14px] tracking-wide uppercase text-light-on-surface-variant">
              {t("pricePerDay")}
            </th>
            {canManage && (
              <th className="px-4 py-3 text-end text-[11px] font-medium leading-[14px] tracking-wide uppercase text-light-on-surface-variant">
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
