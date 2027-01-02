import { cn } from "@/lib/utils";
import type { ConnectionState } from "../Types";

const STYLE: Record<
  ConnectionState,
  { label: string; className: string; dot: string }
> = {
  ONLINE: {
    label: "Online",
    className: "bg-emerald-50 text-emerald-700",
    dot: "bg-emerald-500",
  },
  MISSING_UPLOADS: {
    label: "Missing uploads",
    className: "bg-amber-50 text-amber-800",
    dot: "bg-amber-500",
  },
  OFFLINE: {
    label: "Offline",
    className: "bg-red-50 text-red-700",
    dot: "bg-red-500",
  },
};

export function ConnectionBadge({ state }: { state: ConnectionState }) {
  const style = STYLE[state];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap",
        style.className
      )}
    >
      <span className={cn("size-1.5 rounded-full", style.dot)} />
      {style.label}
    </span>
  );
}
