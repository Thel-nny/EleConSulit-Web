import { CircleAlert, TriangleAlert } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { FormatDateTime } from "@/lib/FormatDate";
import { cn } from "@/lib/utils";
import type { DeviceAlert } from "../Types";

/** Open device alerts: offline devices, failed uploads, obstruction or repositioning. */
export function AlertList({
  alerts,
  emptyText = "No open alerts.",
  className,
}: {
  alerts: DeviceAlert[];
  emptyText?: string;
  className?: string;
}) {
  return (
    <Card className={cn("bg-white", className)}>
      <CardHeader>
        <CardTitle className="text-base font-semibold">Open alerts</CardTitle>
        <CardDescription>
          Resolved once maintenance is recorded.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {alerts.length === 0 ? (
          <p className="py-4 text-center text-base text-slate-500">
            {emptyText}
          </p>
        ) : (
          <ul className="space-y-3">
            {alerts.map((alert) => {
              const critical = alert.severity === "CRITICAL";
              const Icon = critical ? CircleAlert : TriangleAlert;
              return (
                <li key={alert.id} className="flex gap-3">
                  <span
                    className={cn(
                      "mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg",
                      critical
                        ? "bg-red-50 text-red-600"
                        : "bg-amber-50 text-amber-600"
                    )}
                  >
                    <Icon className="size-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="font-medium text-slate-900">{alert.title}</p>
                    <p className="mt-0.5 text-sm text-slate-500">
                      {alert.deviceSerial} · {alert.location}
                    </p>
                    <p className="text-sm text-slate-400">
                      Since {FormatDateTime(alert.raisedAt)}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
