import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { FormatDateTime } from "@/lib/FormatDate";
import type { DeviceHealth, HealthAlert } from "../Types";
import { ALERT_TYPE_LABELS, HealthAlertIcon } from "./HealthAlertIcon";

/** Open thermal, alignment, tamper and offline alerts, each with its device and property. */
export function HealthAlertList({
  alerts,
  devices,
  emptyText = "No open alerts.",
}: {
  alerts: HealthAlert[];
  devices: DeviceHealth[];
  emptyText?: string;
}) {
  return (
    <Card className="bg-white">
      <CardHeader>
        <CardTitle className="font-semibold">Open device alerts</CardTitle>
        <CardDescription>
          Resolved once maintenance is recorded.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {alerts.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-500">{emptyText}</p>
        ) : (
          <ul className="grid gap-3 md:grid-cols-2">
            {alerts.map((alert) => {
              const device = devices.find((d) => d.id === alert.deviceId);
              return (
                <li
                  key={alert.id}
                  className="flex gap-3 rounded-lg p-3 ring-1 ring-slate-900/5"
                >
                  <HealthAlertIcon alert={alert} />
                  <div className="min-w-0">
                    <p className="font-medium text-slate-900">
                      {alert.title}
                      <span className="ml-2 text-xs font-normal text-slate-500">
                        {ALERT_TYPE_LABELS[alert.type]}
                      </span>
                    </p>
                    <p className="text-xs text-slate-500">
                      {device
                        ? [
                            device.serialNumber,
                            device.propertyName,
                            device.roomName,
                          ]
                            .filter(Boolean)
                            .join(" · ")
                        : "Unknown device"}
                    </p>
                    <p className="text-xs text-slate-400">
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
