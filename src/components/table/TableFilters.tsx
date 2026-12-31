import Link from "next/link";
import { SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";

export type FilterOption = { value: string; label: string };

export type Filter = {
  name: string;
  label: string;
  value: string;
  options: FilterOption[];
};

/** Dropdown filters sent as query parameters; applying them starts again from page 1. */
export function TableFilters({
  filters,
  basePath,
  keep = {},
}: {
  filters: Filter[];
  basePath: string;
  /** Other query values to carry over, like a selected tab. */
  keep?: Record<string, string>;
}) {
  const active = filters.some((filter) => filter.value);
  const kept = Object.entries(keep).filter(([, value]) => value);
  const clearHref = kept.length
    ? `${basePath}?${new URLSearchParams(kept).toString()}`
    : basePath;
  return (
    // The key remounts the form so the dropdowns follow the URL after "Clear filters".
    <form
      key={filters.map((filter) => filter.value).join("|")}
      method="get"
      action={basePath}
      className="flex flex-wrap items-end gap-3"
    >
      {kept.map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
      {filters.map((filter) => (
        <label key={filter.name} className="space-y-1.5">
          <span className="block text-sm font-medium text-slate-700">
            {filter.label}
          </span>
          <select
            name={filter.name}
            defaultValue={filter.value}
            className="h-9 min-w-44 rounded-lg border border-input bg-white px-2.5 text-sm text-slate-900 outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <option value="">All</option>
            {filter.options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      ))}
      <Button type="submit" variant="outline" className="h-9 px-3">
        <SlidersHorizontal />
        Filter
      </Button>
      {active ? (
        <Link
          href={clearHref}
          className="flex h-9 items-center text-sm font-medium text-teal-700 hover:underline"
        >
          Clear filters
        </Link>
      ) : null}
    </form>
  );
}
