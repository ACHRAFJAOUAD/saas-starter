"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";

import SearchInput from "@/components/search-input";
import SortHeader from "@/components/sort-header";
import TablePagination from "@/components/table-pagination";
import type { Resource, ResourceStatus } from "@/lib/resources";
import {
  clampPage,
  compareValues,
  DEFAULT_PAGE_SIZE,
  MIN_PAGINATED_ROWS,
  type PageSize,
  type SortDirection,
} from "@/lib/table";
import ResourceRow from "./resource-row";

const filterSelectClass =
  "cursor-pointer rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-[14px] leading-5 text-light-on-surface outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary transition-colors";

type StatusFilter = "all" | ResourceStatus;

export default function ResourcesList({
  resources,
  canUpdate,
  canDelete,
}: {
  resources: Resource[];
  canUpdate: boolean;
  canDelete: boolean;
}) {
  const t = useTranslations("Resources");
  const c = useTranslations("Common");
  const s = useTranslations("Status");
  const showActions = canUpdate || canDelete;

  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [sortColumn, setSortColumn] = useState("name");
  const [sortDir, setSortDir] = useState<SortDirection>("asc");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<PageSize>(DEFAULT_PAGE_SIZE);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();

    const rows = resources.filter((resource) => {
      const matchesQuery = q ? resource.name.toLowerCase().includes(q) : true;
      const matchesStatus =
        statusFilter === "all" ? true : resource.status === statusFilter;
      return matchesQuery && matchesStatus;
    });

    return [...rows].sort((a, b) => {
      let result = 0;
      if (sortColumn === "status") {
        result = compareValues(a.status, b.status);
      } else if (sortColumn === "price") {
        result = compareValues(
          Number(a.price_per_day),
          Number(b.price_per_day),
        );
      } else {
        result = compareValues(a.name, b.name);
      }
      return sortDir === "asc" ? result : -result;
    });
  }, [resources, query, statusFilter, sortColumn, sortDir]);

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

  return (
    <div className="flex flex-col">
      <div className="mb-3 flex flex-wrap items-center gap-3">
        <SearchInput
          value={query}
          onChange={(value) => {
            setQuery(value);
            setPage(1);
          }}
          placeholder={t("searchPlaceholder")}
          className="max-w-xs"
        />

        <select
          value={statusFilter}
          onChange={(event) => {
            setStatusFilter(event.target.value as StatusFilter);
            setPage(1);
          }}
          aria-label={c("status")}
          className={filterSelectClass}
        >
          <option value="all">{c("filterAll")}</option>
          <option value="available">{s("available")}</option>
          <option value="maintenance">{s("maintenance")}</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <p className="py-8 text-center text-[13px] text-light-on-surface-variant">
          {query || statusFilter !== "all" ? c("noResults") : t("empty")}
        </p>
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] border-collapse">
              <thead>
                <tr>
                  <SortHeader
                    label={c("name")}
                    column="name"
                    activeColumn={sortColumn}
                    direction={sortDir}
                    onSort={handleSort}
                  />
                  <SortHeader
                    label={c("status")}
                    column="status"
                    activeColumn={sortColumn}
                    direction={sortDir}
                    onSort={handleSort}
                  />
                  <SortHeader
                    label={t("pricePerDay")}
                    column="price"
                    activeColumn={sortColumn}
                    direction={sortDir}
                    onSort={handleSort}
                    align="end"
                  />
                  {showActions && (
                    <th className="px-4 py-3 text-end text-[11px] font-medium leading-[14px] tracking-wide uppercase text-light-on-surface-variant">
                      {c("actions")}
                    </th>
                  )}
                </tr>
              </thead>
              <tbody>
                {visible.map((resource) => (
                  <ResourceRow
                    key={resource.id}
                    resource={resource}
                    canUpdate={canUpdate}
                    canDelete={canDelete}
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
