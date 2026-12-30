"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";

import SearchInput from "@/components/search-input";
import SortHeader from "@/components/sort-header";
import TablePagination from "@/components/table-pagination";
import type { PlatformTenant } from "@/lib/platform";
import {
  clampPage,
  compareValues,
  DEFAULT_PAGE_SIZE,
  MIN_PAGINATED_ROWS,
  type PageSize,
  type SortDirection,
} from "@/lib/table";
import TenantRow from "./tenant-row";

export default function TenantsList({
  tenants,
  platformPermissions,
}: {
  tenants: PlatformTenant[];
  platformPermissions: string[];
}) {
  const t = useTranslations("Tenants");
  const c = useTranslations("Common");

  const [query, setQuery] = useState("");
  const [sortColumn, setSortColumn] = useState("name");
  const [sortDir, setSortDir] = useState<SortDirection>("asc");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<PageSize>(DEFAULT_PAGE_SIZE);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const rows = q
      ? tenants.filter((tenant) =>
          [tenant.name, tenant.slug, tenant.locale].some((value) =>
            value.toLowerCase().includes(q),
          ),
        )
      : tenants;

    return [...rows].sort((a, b) => {
      const result =
        sortColumn === "status"
          ? compareValues(a.status, b.status)
          : sortColumn === "created"
            ? compareValues(a.created_at ?? "", b.created_at ?? "")
            : compareValues(a.name, b.name);

      return sortDir === "asc" ? result : -result;
    });
  }, [tenants, query, sortColumn, sortDir]);

  const paginated = filtered.length > MIN_PAGINATED_ROWS;
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = clampPage(page, pageCount);
  const start = paginated ? (currentPage - 1) * pageSize : 0;
  const visible = paginated
    ? filtered.slice(start, start + pageSize)
    : filtered;

  function handleSort(column: string) {
    if (column === sortColumn) {
      setSortDir((direction) => (direction === "asc" ? "desc" : "asc"));
    } else {
      setSortColumn(column);
      setSortDir("asc");
    }
    setPage(1);
  }

  function handleSearch(value: string) {
    setQuery(value);
    setPage(1);
  }

  return (
    <div className="flex flex-col">
      <SearchInput
        value={query}
        onChange={handleSearch}
        placeholder={t("searchPlaceholder")}
        className="mb-3 max-w-xs"
      />

      {filtered.length === 0 ? (
        <p className="py-8 text-center text-[13px] leading-[18px] text-light-on-surface-variant">
          {query ? c("noResults") : t("empty")}
        </p>
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] border-collapse">
              <thead>
                <tr>
                  <SortHeader
                    label={t("name")}
                    column="name"
                    activeColumn={sortColumn}
                    direction={sortDir}
                    onSort={handleSort}
                  />
                  <SortHeader
                    label={t("statusLabel")}
                    column="status"
                    activeColumn={sortColumn}
                    direction={sortDir}
                    onSort={handleSort}
                  />
                  <th className="px-4 py-3 text-end text-[11px] font-medium leading-[14px] tracking-wide uppercase text-light-on-surface-variant">
                    {t("membersCount")}
                  </th>
                  <th className="px-4 py-3 text-end text-[11px] font-medium leading-[14px] tracking-wide uppercase text-light-on-surface-variant">
                    {t("clientsCount")}
                  </th>
                  <th className="px-4 py-3 text-end text-[11px] font-medium leading-[14px] tracking-wide uppercase text-light-on-surface-variant">
                    {t("resourcesCount")}
                  </th>
                  <th className="px-4 py-3 text-end text-[11px] font-medium leading-[14px] tracking-wide uppercase text-light-on-surface-variant">
                    {t("bookingsCount")}
                  </th>
                  <SortHeader
                    label={c("createdAt")}
                    column="created"
                    activeColumn={sortColumn}
                    direction={sortDir}
                    onSort={handleSort}
                  />
                  <th className="px-4 py-3 text-end text-[11px] font-medium leading-[14px] tracking-wide uppercase text-light-on-surface-variant">
                    {c("actions")}
                  </th>
                </tr>
              </thead>
              <tbody>
                {visible.map((tenant) => (
                  <TenantRow
                    key={tenant.id}
                    tenant={tenant}
                    platformPermissions={platformPermissions}
                  />
                ))}
              </tbody>
            </table>
          </div>

          {paginated && (
            <TablePagination
              page={currentPage}
              pageCount={pageCount}
              pageSize={pageSize}
              onPageChange={setPage}
              onPageSizeChange={(size) => {
                setPageSize(size);
                setPage(1);
              }}
            />
          )}
        </>
      )}
    </div>
  );
}
