import type { AlertSeverity, HealthAlert } from "@/features/devices/Types";
import { cn } from "@/lib/utils";

export function SeverityBadge({ severity }: { severity: AlertSeverity }) {
  return (
    <span
      className={cn(
        "inline-flex rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap",
        severity === "CRITICAL"
          ? "bg-red-50 text-red-700"
          : "bg-amber-50 text-amber-800"
      )}
    >
      {severity === "CRITICAL" ? "Critical" : "Warning"}
    </span>
  );
}

export function AlertStatusBadge({
  alert,
}: {
  alert: Pick<HealthAlert, "resolvedAt">;
}) {
  return alert.resolvedAt ? (
    <span className="inline-flex rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium whitespace-nowrap text-slate-600">
      Resolved
    </span>
  ) : (
    <span className="inline-flex rounded-full bg-red-50 px-2 py-0.5 text-xs font-medium whitespace-nowrap text-red-700">
      Open
    </span>
  );
}

/** "Room 3 · Demo House", or a note when the device wasn't paired. */
export function AlertLocation(
  alert: Pick<HealthAlert, "roomName" | "propertyName">
): string {
  return alert.roomName
    ? [alert.roomName, alert.propertyName].filter(Boolean).join(" · ")
    : "Not paired when raised";
}
