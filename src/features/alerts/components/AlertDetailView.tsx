import Link from "next/link";
import { ArrowLeft, Clock, Info } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ConnectionBadge } from "@/features/devices/components/ConnectionBadge";
import {
  ALERT_TYPE_LABELS,
  HealthAlertIcon,
} from "@/features/devices/components/HealthAlertIcon";
import { FormatAgo, FormatDateTime } from "@/lib/FormatDate";
import type { AlertDetail, Freshness } from "../Types";
import { AlertLocation, AlertStatusBadge, SeverityBadge } from "./AlertBadges";
import { ResolveAlertForm } from "./ResolveAlertForm";

const FIELD_LABELS: Record<string, string> = {
  battery_pct: "battery",
  board_temp_c: "board temperature",
  wifi_rssi: "Wi-Fi signal",
  last_contact_at: "last contact",
  last_upload_at: "last upload",
};

function Notice({ children }: { children: React.ReactNode }) {
  return (
    <p className="flex gap-2 rounded-lg bg-amber-50 px-3 py-2.5 text-sm text-amber-900">
      <Clock className="mt-0.5 size-4 shrink-0" />
      <span>{children}</span>
    </p>
  );
}

function FreshnessNote({
  status,
  at,
  now,
  what,
}: {
  status: Freshness;
  at: string | null;
  now: string;
  what: string;
}) {
  if (status === "none")
    return <Notice>No {what} has ever been received from this device.</Notice>;
  if (status === "stale" && at)
    return (
      <Notice>
        No {what} since {FormatDateTime(at)} ({FormatAgo(at, now)}).
        {what === "heartbeat"
          ? " The values below are the last ones recorded, not current readings."
          : ""}
      </Notice>
    );
  return null;
}

function Value({
  value,
  unit,
  decimals = 0,
}: {
  value: number | null;
  unit: string;
  decimals?: number;
}) {
  return value === null ? (
    <span className="text-slate-400">Not reported</span>
  ) : (
    <span className="text-slate-900 tabular-nums">
      {value.toFixed(decimals)}
      {unit}
    </span>
  );
}

/** One alert: what happened, the device now, its recorded telemetry and its last upload. */
export function AlertDetailView({ alert }: { alert: AlertDetail }) {
  const now = new Date().toISOString();
  const latest = alert.heartbeats[0] ?? null;
  const missing = alert.missingValues.map((f) => FIELD_LABELS[f] ?? f);
  const details = Object.entries(alert.details ?? {});

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <Link
          href="/alerts"
          className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-900"
        >
          <ArrowLeft className="size-4" />
          Alerts
        </Link>
        <div className="flex flex-wrap items-center gap-3">
          <HealthAlertIcon alert={alert} />
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            {alert.title}
          </h1>
          <SeverityBadge severity={alert.severity} />
          <AlertStatusBadge alert={alert} />
        </div>
        <p className="text-sm text-slate-500">
          {ALERT_TYPE_LABELS[alert.type]} · {alert.deviceSerial} ·{" "}
          {AlertLocation(alert)}
        </p>
      </header>

      <div className="grid gap-6 xl:grid-cols-3">
        <Card className="bg-white">
          <CardHeader>
            <CardTitle className="text-base font-semibold">
              What happened
            </CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="space-y-3 text-base">
              <div>
                <dt className="text-sm text-slate-500">Raised</dt>
                <dd className="text-slate-900">
                  {FormatDateTime(alert.raisedAt)}
                  <span className="ml-2 text-sm text-slate-500">
                    {FormatAgo(alert.raisedAt, now)}
                  </span>
                </dd>
              </div>
              <div>
                <dt className="text-sm text-slate-500">Resolved</dt>
                <dd className="text-slate-900">
                  {alert.resolvedAt ? (
                    <>
                      {FormatDateTime(alert.resolvedAt)}
                      <span className="block text-sm text-slate-500">
                        {alert.resolvedByEmail
                          ? `by ${alert.resolvedByEmail}`
                          : "Automatically, when the device recovered"}
                      </span>
                    </>
                  ) : (
                    <span className="font-medium text-red-700">Still open</span>
                  )}
                </dd>
              </div>
              {alert.resolvedAt ? null : (
                <div className="border-t border-slate-100 pt-4">
                  <ResolveAlertForm alertId={alert.id} />
                </div>
              )}
              <div>
                <dt className="text-sm text-slate-500">Where</dt>
                <dd className="text-slate-900">{AlertLocation(alert)}</dd>
                <dd className="text-sm text-slate-500">
                  Where the device was installed when the alert was raised
                </dd>
              </div>
              {details.length > 0 ? (
                <div>
                  <dt className="text-sm text-slate-500">Recorded value</dt>
                  {details.map(([key, value]) => (
                    <dd key={key} className="text-slate-900">
                      {FIELD_LABELS[key] ?? key}:{" "}
                      {key.endsWith("_at") && typeof value === "string"
                        ? FormatDateTime(value)
                        : String(value ?? "none")}
                      {key === "board_temp_c" ? " °C" : ""}
                    </dd>
                  ))}
                </div>
              ) : null}
            </dl>
          </CardContent>
        </Card>

        <Card className="bg-white">
          <CardHeader>
            <CardTitle className="text-base font-semibold">
              Device now
            </CardTitle>
            <CardDescription>{alert.device.serialNumber}</CardDescription>
          </CardHeader>
          <CardContent>
            <dl className="space-y-3 text-base">
              <div>
                <dt className="text-sm text-slate-500">Connection</dt>
                <dd className="mt-1">
                  <ConnectionBadge state={alert.device.connectionState} />
                  {alert.device.keyRevoked ? (
                    <span className="ml-2 text-sm font-medium text-red-700">
                      Key revoked
                    </span>
                  ) : null}
                </dd>
              </div>
              <div>
                <dt className="text-sm text-slate-500">Installed in</dt>
                <dd className="text-slate-900">
                  {alert.device.roomName ? (
                    `${alert.device.roomName} · ${alert.device.propertyName}`
                  ) : (
                    <span className="text-slate-400">Not paired</span>
                  )}
                </dd>
              </div>
              <div>
                <dt className="text-sm text-slate-500">Last heartbeat</dt>
                <dd className="text-slate-900">
                  {alert.device.lastHeartbeatAt ? (
                    <>
                      {FormatDateTime(alert.device.lastHeartbeatAt)}
                      <span className="ml-2 text-sm text-slate-500">
                        {FormatAgo(alert.device.lastHeartbeatAt, now)}
                      </span>
                    </>
                  ) : (
                    <span className="text-slate-400">Never</span>
                  )}
                </dd>
              </div>
              <div>
                <dt className="text-sm text-slate-500">Firmware</dt>
                <dd className="text-slate-900">
                  {alert.device.firmwareVersion ?? "Unknown"}
                </dd>
              </div>
            </dl>
          </CardContent>
        </Card>

        <Card className="bg-white">
          <CardHeader>
            <CardTitle className="text-base font-semibold">
              Last upload
            </CardTitle>
            <CardDescription>
              The newest meter image the server received
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <FreshnessNote
              status={alert.uploadStatus}
              at={alert.lastUpload?.receivedAt ?? null}
              now={now}
              what="upload"
            />
            {alert.lastUpload ? (
              <dl className="space-y-3 text-base">
                <div>
                  <dt className="text-sm text-slate-500">Received</dt>
                  <dd className="text-slate-900">
                    {FormatDateTime(alert.lastUpload.receivedAt)}
                    <span className="ml-2 text-sm text-slate-500">
                      {FormatAgo(alert.lastUpload.receivedAt, now)}
                    </span>
                  </dd>
                </div>
                <div>
                  <dt className="text-sm text-slate-500">Captured</dt>
                  <dd className="text-slate-900">
                    {FormatDateTime(alert.lastUpload.capturedAt)}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm text-slate-500">Reading status</dt>
                  <dd className="text-slate-900">
                    {alert.lastUpload.status.charAt(0) +
                      alert.lastUpload.status.slice(1).toLowerCase()}
                    {alert.lastUpload.status === "FLAGGED" ? (
                      <Link
                        href={`/readings/${alert.lastUpload.readingId}`}
                        className="ml-2 text-sm font-medium text-teal-700 hover:underline"
                      >
                        Review it
                      </Link>
                    ) : null}
                  </dd>
                </div>
              </dl>
            ) : null}
          </CardContent>
        </Card>
      </div>

      <Card className="gap-5 bg-white">
        <CardHeader>
          <CardTitle className="text-base font-semibold">
            Recorded telemetry
          </CardTitle>
          <CardDescription>
            The device&apos;s last {alert.heartbeats.length || ""} heartbeats,
            newest first, exactly as received.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 px-0">
          <div className="space-y-2 px-4">
            <FreshnessNote
              status={alert.telemetryStatus}
              at={latest?.receivedAt ?? null}
              now={now}
              what="heartbeat"
            />
            {latest && missing.length > 0 ? (
              <p className="flex gap-2 rounded-lg bg-slate-50 px-3 py-2.5 text-sm text-slate-700">
                <Info className="mt-0.5 size-4 shrink-0" />
                <span>
                  The latest heartbeat didn&apos;t include: {missing.join(", ")}
                  .
                </span>
              </p>
            ) : null}
          </div>
          {alert.heartbeats.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-base">
                <thead>
                  <tr className="border-y border-slate-100 bg-slate-50/60 text-left text-sm whitespace-nowrap text-slate-500">
                    <th className="px-4 py-2.5 font-medium">Received</th>
                    <th className="px-4 py-2.5 font-medium">Battery</th>
                    <th className="px-4 py-2.5 font-medium">Temperature</th>
                    <th className="px-4 py-2.5 font-medium">Wi-Fi signal</th>
                    <th className="px-4 py-2.5 font-medium">Firmware</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {alert.heartbeats.map((hb) => (
                    <tr key={hb.receivedAt}>
                      <td className="px-4 py-3 whitespace-nowrap text-slate-900">
                        {FormatDateTime(hb.receivedAt)}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <Value value={hb.battery} unit="%" />
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <Value value={hb.temperature} unit=" °C" decimals={1} />
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <Value value={hb.wifi} unit=" dBm" />
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        {hb.firmwareVersion ?? (
                          <span className="text-slate-400">Not reported</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
}
