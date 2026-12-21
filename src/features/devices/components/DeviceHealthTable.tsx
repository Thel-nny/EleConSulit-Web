import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { FormatAgo, FormatDateTime } from "@/lib/FormatDate";
import { cn } from "@/lib/utils";
import { EXPECTED_UPLOADS_PER_DAY, GetConnectionState } from "../DeviceHealth";
import type { DeviceHealth, HealthAlert, Reported } from "../Types";
import { ConnectionBadge } from "./ConnectionBadge";
import { ALERT_TYPE_LABELS } from "./HealthAlertIcon";

function ReportedValue({
  reported,
  unit,
  warn,
}: {
  reported: Reported<number>;
  unit: string;
  warn?: boolean;
}) {
  if (!reported) return <span className="text-slate-400">Not reported</span>;
  return (
    <>
      <p
        className={cn(
          "tabular-nums",
          warn ? "font-semibold text-amber-700" : "text-slate-900"
        )}
      >
        {reported.value}
        {unit}
      </p>
      <p className="text-xs text-slate-500">
        {FormatDateTime(reported.reportedAt)}
      </p>
    </>
  );
}

/** Each device's latest heartbeat, battery and temperature, always with when it was reported. */
export function DeviceHealthTable({
  devices,
  alerts,
  asOf,
}: {
  devices: DeviceHealth[];
  alerts: HealthAlert[];
  asOf: string;
}) {
  return (
    <Card className="bg-white">
      <CardHeader>
        <CardTitle className="font-semibold">All devices</CardTitle>
        <CardDescription>
          Values are the last ones each device reported. A silent device keeps
          its old values and times; nothing is filled in for it.
        </CardDescription>
      </CardHeader>
      <CardContent className="px-0">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-left text-xs text-slate-500">
                <th className="px-4 py-2 font-medium">Device</th>
                <th className="px-4 py-2 font-medium">Location</th>
                <th className="px-4 py-2 font-medium">Connection</th>
                <th className="px-4 py-2 font-medium">Last heartbeat</th>
                <th className="px-4 py-2 font-medium">Last image</th>
                <th className="px-4 py-2 font-medium">Battery</th>
                <th className="px-4 py-2 font-medium">Temperature</th>
                <th className="px-4 py-2 font-medium">Alerts</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {devices.map((device) => {
                const state = GetConnectionState(device, asOf);
                const deviceAlerts = alerts.filter(
                  (a) => a.deviceId === device.id
                );
                const hot = deviceAlerts.some((a) => a.type === "THERMAL");
                return (
                  <tr
                    key={device.id}
                    className={cn(
                      "align-top",
                      state === "OFFLINE" && "bg-red-50/30"
                    )}
                  >
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-900">
                        {device.serialNumber}
                      </p>
                      <p className="text-xs text-slate-500">
                        Firmware {device.firmwareVersion ?? "unknown"}
                      </p>
                      {device.keyRevoked ? (
                        <p className="text-xs font-medium text-red-700">
                          Key revoked
                        </p>
                      ) : null}
                    </td>
                    <td className="px-4 py-3">
                      {device.roomName ? (
                        <>
                          <p className="text-slate-900">{device.roomName}</p>
                          <p className="text-xs text-slate-500">
                            {device.propertyName}
                          </p>
                        </>
                      ) : (
                        <span className="text-slate-400">Not paired</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <ConnectionBadge state={state} />
                      {state === "OFFLINE" ? (
                        <p className="mt-1 text-xs text-slate-500">
                          Showing last reported values
                        </p>
                      ) : null}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      {device.lastHeartbeatAt ? (
                        <>
                          <p className="text-slate-900">
                            {FormatDateTime(device.lastHeartbeatAt)}
                          </p>
                          <p className="text-xs text-slate-500">
                            {FormatAgo(device.lastHeartbeatAt, asOf)}
                          </p>
                        </>
                      ) : (
                        <span className="text-slate-400">Never</span>
                      )}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      {device.lastUploadAt ? (
                        <>
                          <p className="text-slate-900">
                            {FormatDateTime(device.lastUploadAt)}
                          </p>
                          {device.uploadsToday !== null ? (
                            <p className="text-xs text-slate-500">
                              {device.uploadsToday} / {EXPECTED_UPLOADS_PER_DAY}{" "}
                              today
                            </p>
                          ) : (
                            <p className="text-xs text-slate-500">
                              {FormatAgo(device.lastUploadAt, asOf)}
                            </p>
                          )}
                        </>
                      ) : (
                        <span className="text-slate-400">Never</span>
                      )}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <ReportedValue reported={device.battery} unit="%" />
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <ReportedValue
                        reported={device.temperature}
                        unit="°C"
                        warn={hot}
                      />
                    </td>
                    <td className="px-4 py-3">
                      {deviceAlerts.length === 0 ? (
                        <span className="text-slate-400">None</span>
                      ) : (
                        <div className="flex flex-wrap gap-1">
                          {deviceAlerts.map((alert) => (
                            <span
                              key={alert.id}
                              className={cn(
                                "rounded-full px-2 py-0.5 text-xs font-medium",
                                alert.severity === "CRITICAL"
                                  ? "bg-red-50 text-red-700"
                                  : "bg-amber-50 text-amber-800"
                              )}
                            >
                              {ALERT_TYPE_LABELS[alert.type]}
                            </span>
                          ))}
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
