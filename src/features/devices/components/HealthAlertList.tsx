import Link from "next/link";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { AlertLocation } from "@/features/alerts/components/AlertBadges";
import { FormatDateTime } from "@/lib/FormatDate";
import type { HealthAlert } from "../Types";
import { ALERT_TYPE_LABELS, HealthAlertIcon } from "./HealthAlertIcon";

/** How many alerts the Devices page lists; the rest are on the Alerts page. */
const SHOWN = 6;

/** Open device alerts, each with its device and where it was installed. */
export function HealthAlertList({ alerts }: { alerts: HealthAlert[] }) {
  return (
    <Card className="bg-white">
      <CardHeader>
        <CardTitle className="font-semibold">
          Open device alerts ({alerts.length})
        </CardTitle>
        <CardDescription>
          Select one for its recorded telemetry.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {alerts.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-500">
            No open alerts.
          </p>
        ) : (
          <ul className="grid gap-3 md:grid-cols-2">
            {alerts.slice(0, SHOWN).map((alert) => (
              <li key={alert.id}>
                <Link
                  href={`/alerts/${alert.id}`}
                  className="flex gap-3 rounded-lg p-3 ring-1 ring-slate-900/5 hover:bg-slate-50"
                >
                  <HealthAlertIcon alert={alert} />
                  <div className="min-w-0">
                    <p className="font-medium text-slate-900">
                      {alert.title}
                      <span className="ml-2 text-xs font-normal text-slate-500">
                        {ALERT_TYPE_LABELS[alert.type]}
                      </span>
                    </p>
                    <p className="text-sm text-slate-500">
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
        {alerts.length > SHOWN ? (
          <Link
            href="/alerts"
            className="inline-block text-sm font-medium text-teal-700 hover:underline"
          >
            View all {alerts.length} alerts
          </Link>
        ) : null}
      </CardContent>
    </Card>
  );
}
