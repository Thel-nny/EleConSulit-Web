import {
  Ban,
  CloudOff,
  Crosshair,
  Thermometer,
  WifiOff,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { HealthAlert, HealthAlertType } from "../Types";

const ICONS: Record<HealthAlertType, LucideIcon> = {
  OFFLINE: WifiOff,
  MISSING_UPLOADS: CloudOff,
  THERMAL: Thermometer,
  ALIGNMENT: Crosshair,
  TAMPER: Ban,
};

export const ALERT_TYPE_LABELS: Record<HealthAlertType, string> = {
  OFFLINE: "Offline",
  MISSING_UPLOADS: "Missing uploads",
  THERMAL: "Thermal",
  ALIGNMENT: "Alignment",
  TAMPER: "Tamper",
};

export function HealthAlertIcon({
  alert,
}: {
  alert: Pick<HealthAlert, "type" | "severity">;
}) {
  const Icon = ICONS[alert.type];
  return (
    <span
      className={cn(
        "flex size-7 shrink-0 items-center justify-center rounded-lg",
        alert.severity === "CRITICAL"
          ? "bg-red-50 text-red-600"
          : "bg-amber-50 text-amber-600"
      )}
    >
      <Icon className="size-4" />
    </span>
  );
}
