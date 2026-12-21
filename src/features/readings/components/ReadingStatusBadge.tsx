import { cn } from "@/lib/utils";
import type { ReadingStatus } from "../Types";

const STYLE: Record<ReadingStatus, { label: string; className: string }> = {
  PENDING: { label: "Pending", className: "bg-slate-100 text-slate-600" },
  ACCEPTED: { label: "Accepted", className: "bg-emerald-50 text-emerald-700" },
  FLAGGED: { label: "Flagged", className: "bg-amber-50 text-amber-800" },
  REJECTED: { label: "Rejected", className: "bg-red-50 text-red-700" },
};

export function ReadingStatusBadge({ status }: { status: ReadingStatus }) {
  const style = STYLE[status];
  return (
    <span
      className={cn(
        "inline-flex rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap",
        style.className
      )}
    >
      {style.label}
    </span>
  );
}
