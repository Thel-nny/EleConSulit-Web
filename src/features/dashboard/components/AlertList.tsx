import Link from "next/link";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { AlertLocation } from "@/features/alerts/components/AlertBadges";
import { HealthAlertIcon } from "@/features/devices/components/HealthAlertIcon";
import type { HealthAlert } from "@/features/devices/Types";
import { FormatDateTime } from "@/lib/FormatDate";
import { cn } from "@/lib/utils";

/** How many alerts the dashboard lists; the rest are on the Alerts page. */
const SHOWN = 5;

/** The newest open device alerts, each linking to its details. */
export function AlertList({
  alerts,
  className,
}: {
  alerts: HealthAlert[];
  className?: string;
}) {
  return (
    <Card className={cn("bg-white", className)}>
      <CardHeader>
        <CardTitle className="text-base font-semibold">
          Open alerts ({alerts.length})
        </CardTitle>
        <CardDescription>
          Missing uploads and device-health problems, newest first.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {alerts.length === 0 ? (
          <p className="py-4 text-center text-base text-slate-500">
            No open alerts. Every device is healthy.
          </p>
        ) : (
          <ul className="space-y-1">
            {alerts.slice(0, SHOWN).map((alert) => (
              <li key={alert.id}>
                <Link
                  href={`/alerts/${alert.id}`}
                  className="-mx-2 flex gap-3 rounded-lg p-2 hover:bg-slate-50"
                >
                  <HealthAlertIcon alert={alert} />
                  <div className="min-w-0">
                    <p className="font-medium text-slate-900">{alert.title}</p>
                    <p className="mt-0.5 text-sm text-slate-500">
                      {alert.deviceSerial} · {AlertLocation(alert)}
                    </p>
                    <p className="text-sm text-slate-400">
                      Since {FormatDateTime(alert.raisedAt)}
                    </p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
        {alerts.length > 0 ? (
          <Link
            href="/alerts"
            className="inline-block text-sm font-medium text-teal-700 hover:underline"
          >
            {alerts.length > SHOWN
              ? `View all ${alerts.length} alerts`
              : "Go to Alerts"}
          </Link>
        ) : null}
      </CardContent>
    </Card>
  );
}
