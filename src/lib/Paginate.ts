/** Rows per page in admin tables. */
export const PAGE_SIZE = 10;

export type SearchParams = Record<string, string | string[] | undefined>;

export type PageOf<T> = {
  rows: T[];
  page: number;
  pageCount: number;
  total: number;
  /** 1-based position of the first and last row shown; 0 when empty. */
  start: number;
  end: number;
};

/** The first value of a query parameter, or "" if it's missing. */
export function GetParam(params: SearchParams, key: string): string {
  const value = params[key];
  return (Array.isArray(value) ? value[0] : value) ?? "";
}

/** One page of rows; a page number out of range falls back to the nearest valid one. */
export function Paginate<T>(
  rows: T[],
  pageParam: string,
  size = PAGE_SIZE
): PageOf<T> {
  const pageCount = Math.max(1, Math.ceil(rows.length / size));
  const asked = Number.parseInt(pageParam, 10);
  const page = Number.isNaN(asked)
    ? 1
    : Math.min(Math.max(asked, 1), pageCount);
  const from = (page - 1) * size;
  return {
    rows: rows.slice(from, from + size),
    page,
    pageCount,
    total: rows.length,
    start: rows.length === 0 ? 0 : from + 1,
    end: Math.min(from + size, rows.length),
  };
}
