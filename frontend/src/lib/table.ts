export type SortDirection = "asc" | "desc";

export const PAGE_SIZES = [10, 20, 50, 100] as const;

export type PageSize = (typeof PAGE_SIZES)[number];

export const DEFAULT_PAGE_SIZE: PageSize = 10;

// Pagination controls (and row slicing) only kick in once a list is longer
// than this, so short lists stay clean and show every row at once.
export const MIN_PAGINATED_ROWS = 20;

// Compares two values for sorting, keeping numbers numeric and everything else
// a locale-aware string comparison.
export function compareValues(
  a: string | number | null,
  b: string | number | null,
): number {
  if (a === null || a === undefined) return 1;
  if (b === null || b === undefined) return -1;

  if (typeof a === "number" && typeof b === "number") {
    return a - b;
  }

  return String(a).localeCompare(String(b), undefined, { sensitivity: "base" });
}

export function clampPage(page: number, pageCount: number): number {
  if (pageCount <= 0) return 1;
  return Math.min(Math.max(page, 1), pageCount);
}
