"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";

import StatusBadge from "@/components/status-badge";
import SortHeader from "@/components/sort-header";
import TablePagination from "@/components/table-pagination";
import SearchInput from "@/components/search-input";
import type { BookingRecord, BookingStatus } from "@/lib/bookings";
import {
  clampPage,
  compareValues,
  DEFAULT_PAGE_SIZE,
  MIN_PAGINATED_ROWS,
  type PageSize,
  type SortDirection,
} from "@/lib/table";
import BookingRowActions from "./booking-row-actions";

const amountFormatter = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const filterSelectClass =
  "cursor-pointer rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-[14px] leading-5 text-light-on-surface outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary transition-colors";

function formatDate(value: string): string {
  const [year, month, day] = value.slice(0, 10).split("-");

  if (!year || !month || !day) {
    return value;
  }

  return `${day}/${month}/${year}`;
}

type StatusFilter = "all" | BookingStatus;

const STATUS_OPTIONS: BookingStatus[] = [
  "pending",
  "confirmed",
  "cancelled",
  "completed",
];

export default function BookingsList({
  bookings,
  canUpdate,
  canDelete,
}: {
  bookings: BookingRecord[];
  canUpdate: boolean;
  canDelete: boolean;
}) {
  const t = useTranslations("Bookings");
  const c = useTranslations("Common");
  const s = useTranslations("Status");
  const showActions = canUpdate || canDelete;

  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [sortColumn, setSortColumn] = useState("date");
  const [sortDir, setSortDir] = useState<SortDirection>("desc");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<PageSize>(DEFAULT_PAGE_SIZE);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();

    const rows = bookings.filter((booking) => {
      const haystack = `${booking.client?.name ?? ""} ${
        booking.resource?.name ?? ""
      }`.toLowerCase();
      const matchesQuery = q ? haystack.includes(q) : true;
      const matchesStatus =
        statusFilter === "all" ? true : booking.status === statusFilter;
      return matchesQuery && matchesStatus;
    });

    return [...rows].sort((a, b) => {
      let result = 0;
      if (sortColumn === "amount") {
        result = compareValues(Number(a.total_price), Number(b.total_price));
      } else if (sortColumn === "client") {
        result = compareValues(a.client?.name ?? null, b.client?.name ?? null);
      } else {
        result = compareValues(
          a.start_date.slice(0, 10),
          b.start_date.slice(0, 10),
        );
      }
      return sortDir === "asc" ? result : -result;
    });
  }, [bookings, query, statusFilter, sortColumn, sortDir]);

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
      setSortDir(column === "date" ? "desc" : "asc");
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
          {STATUS_OPTIONS.map((status) => (
            <option key={status} value={status}>
              {s(status)}
            </option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <p className="py-10 text-center text-[14px] leading-5 text-light-on-surface-variant">
          {query || statusFilter !== "all" ? c("noResults") : t("empty")}
        </p>
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-[14px]">
              <thead>
                <tr className="text-start">
                  <SortHeader
                    label={c("client")}
                    column="client"
                    activeColumn={sortColumn}
                    direction={sortDir}
                    onSort={handleSort}
                  />
                  <th className="px-4 py-3 text-start text-[11px] font-medium leading-[14px] tracking-wide uppercase text-light-on-surface-variant">
                    {c("resource")}
                  </th>
                  <SortHeader
                    label={c("dates")}
                    column="date"
                    activeColumn={sortColumn}
                    direction={sortDir}
                    onSort={handleSort}
                  />
                  <th className="px-4 py-3 text-start text-[11px] font-medium leading-[14px] tracking-wide uppercase text-light-on-surface-variant">
                    {showActions ? t("statusActions") : c("status")}
                  </th>
                  <SortHeader
                    label={c("amount")}
                    column="amount"
                    activeColumn={sortColumn}
                    direction={sortDir}
                    onSort={handleSort}
                    align="end"
                  />
                </tr>
              </thead>
              <tbody>
                {visible.map((booking) => (
                  <tr
                    key={booking.id}
                    className="border-t border-light-outline-variant hover:bg-light-surface-container-low transition-colors"
                  >
                    <td className="px-4 py-3 text-[14px] font-medium leading-5 text-light-on-surface">
                      {booking.client?.name ?? "—"}
                    </td>
                    <td className="px-4 py-3 text-[14px] leading-5 text-light-on-surface-variant">
                      {booking.resource?.name ?? "—"}
                    </td>
                    <td className="px-4 py-3 text-[14px] leading-5 text-light-on-surface-variant font-mono tabular-nums">
                      {formatDate(booking.start_date)} –{" "}
                      {formatDate(booking.end_date)}
                    </td>
                    <td className="px-4 py-3">
                      {showActions ? (
                        <BookingRowActions
                          bookingId={booking.id}
                          status={booking.status}
                          canUpdate={canUpdate}
                          canDelete={canDelete}
                          subject={
                            booking.client?.name ??
                            booking.resource?.name ??
                            `#${booking.id}`
                          }
                        />
                      ) : (
                        <StatusBadge status={booking.status} />
                      )}
                    </td>
                    <td className="px-4 py-3 text-end text-[14px] leading-5 text-light-on-surface-variant font-mono tabular-nums">
                      {amountFormatter.format(Number(booking.total_price))}
                    </td>
                  </tr>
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
