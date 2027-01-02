import type { ReactNode } from "react";
import Link from "next/link";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { FormatAgo, FormatDateTime } from "@/lib/FormatDate";
import { cn } from "@/lib/utils";
import { EXPECTED_UPLOADS_PER_DAY } from "../DeviceHealth";
import type { DeviceHealth, HealthAlert, Reported } from "../Types";
import { ConnectionBadge } from "./ConnectionBadge";
import { ALERT_TYPE_LABELS } from "./HealthAlertIcon";

/** A value from the device's newest heartbeat; its time is in the Last heartbeat column. */
function ReportedValue({
  reported,
  unit,
  warn,
  decimals = 0,
}: {
  reported: Reported<number>;
  unit: string;
  warn?: boolean;
  decimals?: number;
}) {
  if (!reported) return <span className="text-slate-400">Not reported</span>;
  return (
    <span
      className={cn(
        "tabular-nums",
        warn ? "font-semibold text-amber-700" : "text-slate-900"
      )}
    >
      {reported.value.toFixed(decimals)}
      {unit}
    </span>
  );
}

/** Each device's connection, last heartbeat and upload, and the telemetry from that heartbeat. */
export function DeviceHealthTable({
  devices,
  alerts,
  asOf,
  total,
  filters,
  pagination,
}: {
  devices: DeviceHealth[];
  alerts: HealthAlert[];
  asOf: string;
  /** Every registered device, before filtering. */
  total: number;
  filters: ReactNode;
  pagination: ReactNode;
}) {
  return (
    <Card className="gap-5 bg-white">
      <CardHeader>
        <CardTitle className="text-base font-semibold">
          All devices ({total})
        </CardTitle>
        <CardDescription>
          Battery, temperature and Wi-Fi come from each device&apos;s last
          heartbeat. A silent device keeps its old values and times; nothing is
          filled in for it.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4 px-0">
        <div className="px-4">{filters}</div>
        {devices.length === 0 ? (
          <p className="py-4 text-center text-base text-slate-500">
            No devices match these filters.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-base">
              <thead>
                <tr className="border-y border-slate-100 bg-slate-50/60 text-left text-sm whitespace-nowrap text-slate-500">
                  <th className="px-4 py-2.5 font-medium">Device</th>
                  <th className="px-4 py-2.5 font-medium">Location</th>
                  <th className="px-4 py-2.5 font-medium">Connection</th>
                  <th className="px-4 py-2.5 font-medium">Last heartbeat</th>
                  <th className="px-4 py-2.5 font-medium">Last image</th>
                  <th className="px-4 py-2.5 font-medium">Telemetry</th>
                  <th className="px-4 py-2.5 font-medium">Alerts</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {devices.map((device) => {
                  const state = device.connectionState;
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
                      <td className="px-4 py-3.5">
                        <Link
                          href={`/devices/${device.id}`}
                          className="font-medium whitespace-nowrap text-teal-800 hover:underline"
                        >
                          {device.serialNumber}
                        </Link>
                        <p className="mt-0.5 text-sm text-slate-500">
                          Firmware {device.firmwareVersion ?? "unknown"}
                        </p>
                        {device.keyRevoked ? (
                          <p className="mt-0.5 text-sm font-medium text-red-700">
                            Key revoked
                          </p>
                        ) : null}
                      </td>
                      <td className="px-4 py-3.5">
                        {device.roomName ? (
                          <>
                            <p className="whitespace-nowrap text-slate-900">
                              {device.roomName}
                            </p>
                            <p className="mt-0.5 text-sm whitespace-nowrap text-slate-500">
                              {device.propertyName}
                            </p>
                          </>
                        ) : (
                          <span className="text-slate-400">Not paired</span>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <ConnectionBadge state={state} />
                        {state === "OFFLINE" && device.lastHeartbeatAt ? (
                          <p className="mt-1 text-sm text-slate-500">
                            Showing last reported values
                          </p>
                        ) : null}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        {device.lastHeartbeatAt ? (
                          <>
                            <p className="text-slate-900">
                              {FormatDateTime(device.lastHeartbeatAt)}
                            </p>
                            <p className="mt-0.5 text-sm text-slate-500">
                              {FormatAgo(device.lastHeartbeatAt, asOf)}
                            </p>
                          </>
                        ) : (
                          <span className="text-slate-400">Never</span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        {device.lastUploadAt ? (
                          <>
                            <p className="text-slate-900">
                              {FormatDateTime(device.lastUploadAt)}
                            </p>
                            {device.uploadsToday !== null ? (
                              <p className="mt-0.5 text-sm text-slate-500">
                                {device.uploadsToday} /{" "}
                                {EXPECTED_UPLOADS_PER_DAY} today
                              </p>
                            ) : (
                              <p className="mt-0.5 text-sm text-slate-500">
                                {FormatAgo(device.lastUploadAt, asOf)}
                              </p>
                            )}
                          </>
                        ) : (
                          <span className="text-slate-400">Never</span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <dl className="grid grid-cols-[auto_auto] gap-x-3 gap-y-0.5 text-sm">
                          <dt className="text-slate-500">Battery</dt>
                          <dd>
                            <ReportedValue reported={device.battery} unit="%" />
                          </dd>
                          <dt className="text-slate-500">Temp.</dt>
                          <dd>
                            <ReportedValue
                              reported={device.temperature}
                              unit=" °C"
                              decimals={1}
                              warn={hot}
                            />
                          </dd>
                          <dt className="text-slate-500">Wi-Fi</dt>
                          <dd>
                            <ReportedValue reported={device.wifi} unit=" dBm" />
                          </dd>
                        </dl>
                      </td>
                      <td className="px-4 py-3.5">
                        {deviceAlerts.length === 0 ? (
                          <span className="text-slate-400">None</span>
                        ) : (
                          <div className="flex flex-wrap gap-1">
                            {deviceAlerts.map((alert) => (
                              <Link
                                href={`/alerts/${alert.id}`}
                                key={alert.id}
                                className={cn(
                                  "rounded-full px-2 py-0.5 text-xs font-medium",
                                  alert.severity === "CRITICAL"
                                    ? "bg-red-50 text-red-700"
                                    : "bg-amber-50 text-amber-800"
                                )}
                              >
                                {ALERT_TYPE_LABELS[alert.type]}
                              </Link>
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
        )}
        <div className="px-4">{pagination}</div>
      </CardContent>
    </Card>
  );
}
