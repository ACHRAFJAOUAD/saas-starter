"use client";

import type { SortDirection } from "@/lib/table";

type SortHeaderProps = {
  label: string;
  column: string;
  activeColumn: string;
  direction: SortDirection;
  onSort: (column: string) => void;
  align?: "start" | "end";
};

// A clickable table header cell that cycles asc/desc for its column.
export default function SortHeader({
  label,
  column,
  activeColumn,
  direction,
  onSort,
  align = "start",
}: SortHeaderProps) {
  const active = activeColumn === column;

  return (
    <th
      className={`px-4 py-3 text-[11px] font-medium leading-[14px] tracking-wide uppercase text-light-on-surface-variant ${
        align === "end" ? "text-end" : "text-start"
      }`}
    >
      <button
        type="button"
        onClick={() => onSort(column)}
        className={`inline-flex cursor-pointer items-center gap-1 tracking-wide uppercase transition-colors hover:text-light-on-surface ${
          align === "end" ? "flex-row-reverse" : ""
        } ${active ? "text-light-on-surface" : ""}`}
      >
        {label}
        <span
          className="material-symbols-outlined text-[14px]"
          aria-hidden="true"
        >
          {active ? (direction === "asc" ? "arrow_upward" : "arrow_downward") : "unfold_more"}
        </span>
      </button>
    </th>
  );
}
