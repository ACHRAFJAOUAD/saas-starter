"use client";

import { useLocale, useTranslations } from "next-intl";

import { PAGE_SIZES, type PageSize } from "@/lib/table";

type TablePaginationProps = {
  page: number;
  pageCount: number;
  pageSize: PageSize;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: PageSize) => void;
};

const navButtonClass =
  "inline-flex items-center justify-center rounded border border-light-outline-variant bg-light-surface-container-lowest p-1 text-light-on-surface-variant transition-colors hover:bg-light-surface-container-low hover:text-light-on-surface cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed";

export default function TablePagination({
  page,
  pageCount,
  pageSize,
  onPageChange,
  onPageSizeChange,
}: TablePaginationProps) {
  const c = useTranslations("Common");
  const isRtl = useLocale() === "ar";

  const previousIcon = isRtl ? "chevron_right" : "chevron_left";
  const nextIcon = isRtl ? "chevron_left" : "chevron_right";

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 pt-4">
      <label className="flex items-center gap-2 text-[12px] leading-4 text-light-on-surface-variant">
        {c("rowsPerPage")}
        <select
          value={pageSize}
          onChange={(event) =>
            onPageSizeChange(Number(event.target.value) as PageSize)
          }
          className="cursor-pointer rounded border border-light-outline-variant bg-light-surface-container-lowest px-2 py-1 text-[12px] leading-4 text-light-on-surface outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
        >
          {PAGE_SIZES.map((size) => (
            <option key={size} value={size}>
              {size}
            </option>
          ))}
        </select>
      </label>

      <div className="flex items-center gap-3 text-[12px] leading-4 text-light-on-surface-variant">
        <span className="tabular-nums">
          {c("pageInfo", { page, count: pageCount })}
        </span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            aria-label={c("previousPage")}
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
            className={navButtonClass}
          >
            <span className="material-symbols-outlined text-[18px]">
              {previousIcon}
            </span>
          </button>
          <button
            type="button"
            aria-label={c("nextPage")}
            disabled={page >= pageCount}
            onClick={() => onPageChange(page + 1)}
            className={navButtonClass}
          >
            <span className="material-symbols-outlined text-[18px]">
              {nextIcon}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
