import { cn } from "@/lib/utils";
import type { DeviceStatus } from "../Types";

const STYLE: Record<
  DeviceStatus,
  { label: string; className: string; dot: string }
> = {
  ONLINE: {
    label: "Online",
    className: "bg-emerald-50 text-emerald-700",
    dot: "bg-emerald-500",
  },
  WARNING: {
    label: "Needs check",
    className: "bg-amber-50 text-amber-800",
    dot: "bg-amber-500",
  },
  OFFLINE: {
    label: "Offline",
    className: "bg-red-50 text-red-700",
    dot: "bg-red-500",
  },
};

export function DeviceStatusBadge({ status }: { status: DeviceStatus }) {
  const style = STYLE[status];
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
