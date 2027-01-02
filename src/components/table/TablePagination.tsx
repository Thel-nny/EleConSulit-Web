import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { PageOf } from "@/lib/Paginate";
import { cn } from "@/lib/utils";

/** Page numbers to show: all of them when few, otherwise the ends and the pages around the current one. */
function PageNumbers(page: number, pageCount: number): (number | "gap")[] {
  if (pageCount <= 7) return Array.from({ length: pageCount }, (_, i) => i + 1);
  const shown = new Set([1, pageCount, page - 1, page, page + 1]);
  const numbers = [...shown]
    .filter((n) => n >= 1 && n <= pageCount)
    .sort((a, b) => a - b);
  return numbers.flatMap((n, i) =>
    i > 0 && n - numbers[i - 1] > 1 ? ["gap" as const, n] : [n]
  );
}

const ITEM =
  "flex h-8 min-w-8 items-center justify-center rounded-lg px-2 text-sm";

/** "Showing 11–20 of 34" with Previous, page numbers and Next. Each link keeps the current filters. */
export function TablePagination({
  basePath,
  params,
  result,
}: {
  basePath: string;
  /** The active filters, carried into every page link. */
  params: Record<string, string>;
  result: PageOf<unknown>;
}) {
  const { page, pageCount, start, end, total } = result;
  if (total === 0) return null;

  function Href(target: number) {
    const query = new URLSearchParams(
      Object.entries(params).filter(([, value]) => value)
    );
    if (target > 1) query.set("page", String(target));
    const text = query.toString();
    return text ? `${basePath}?${text}` : basePath;
  }

  return (
    <nav
      aria-label="Pages"
      className="flex flex-wrap items-center justify-between gap-3"
    >
      <p className="text-sm text-slate-500 tabular-nums">
        Showing {start}–{end} of {total}
      </p>
      {pageCount > 1 ? (
        <div className="flex items-center gap-1">
          {page > 1 ? (
            <Link
              href={Href(page - 1)}
              className={cn(ITEM, "text-slate-700 hover:bg-slate-100")}
            >
              <ChevronLeft className="size-4" />
              <span className="sr-only">Previous page</span>
            </Link>
          ) : (
            <span className={cn(ITEM, "text-slate-300")}>
              <ChevronLeft className="size-4" />
            </span>
          )}
          {PageNumbers(page, pageCount).map((n, i) =>
            n === "gap" ? (
              <span key={`gap-${i}`} className={cn(ITEM, "text-slate-400")}>
                …
              </span>
            ) : (
              <Link
                key={n}
                href={Href(n)}
                aria-current={n === page ? "page" : undefined}
                className={cn(
                  ITEM,
                  "tabular-nums",
                  n === page
                    ? "bg-teal-700 font-medium text-white"
                    : "text-slate-700 hover:bg-slate-100"
                )}
              >
                {n}
              </Link>
            )
          )}
          {page < pageCount ? (
            <Link
              href={Href(page + 1)}
              className={cn(ITEM, "text-slate-700 hover:bg-slate-100")}
            >
              <ChevronRight className="size-4" />
              <span className="sr-only">Next page</span>
            </Link>
          ) : (
            <span className={cn(ITEM, "text-slate-300")}>
              <ChevronRight className="size-4" />
            </span>
          )}
        </div>
      ) : null}
    </nav>
  );
}
