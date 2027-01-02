import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { GetAlerts } from "@/features/alerts/api/AdminAlerts";
import { FormatAgo, FormatDateTime } from "@/lib/FormatDate";
import { GetDevices } from "../api/AdminDevices";
import { GetUnits } from "../api/AdminUnits";
import type { Reported } from "../Types";
import { ConnectionBadge } from "./ConnectionBadge";
import { DeviceActions } from "./DeviceActions";
import { HealthAlertList } from "./HealthAlertList";

function Row({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <dt className="text-sm text-slate-500">{label}</dt>
      <dd className="text-slate-900">{children}</dd>
    </div>
  );
}

function Telemetry({
  value,
  unit,
  decimals = 0,
}: {
  value: Reported<number>;
  unit: string;
  decimals?: number;
}) {
  return value ? (
    <span className="tabular-nums">
      {value.value.toFixed(decimals)}
      {unit}
    </span>
  ) : (
    <span className="text-slate-400">Not reported</span>
  );
}

/** One device: its state, telemetry, open alerts and the pair, unpair and revoke actions. */
export async function DeviceDetail({ id }: { id: string }) {
  const [devices, alerts, units] = await Promise.all([
    GetDevices(),
    GetAlerts(),
    GetUnits(),
  ]);
  const device = devices.find((d) => d.id === id);
  if (!device) notFound();
  const now = new Date().toISOString();
  const telemetryAt =
    device.battery?.reportedAt ??
    device.temperature?.reportedAt ??
    device.wifi?.reportedAt ??
    null;

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <Link
          href="/devices"
          className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-900"
        >
          <ArrowLeft className="size-4" />
          Devices
        </Link>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            {device.serialNumber}
          </h1>
          <ConnectionBadge state={device.connectionState} />
          {device.keyRevoked ? (
            <span className="rounded-full bg-red-50 px-2 py-0.5 text-xs font-medium text-red-700">
              Key revoked
            </span>
          ) : null}
        </div>
        <p className="text-sm text-slate-500">
          {device.roomName
            ? `${device.roomName} · ${device.propertyName}`
            : "Not paired with a unit"}
        </p>
      </header>

      <div className="grid gap-6 xl:grid-cols-5">
        <div className="space-y-6 xl:col-span-3">
          <Card className="bg-white">
            <CardHeader>
              <CardTitle className="text-base font-semibold">Status</CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="grid gap-4 text-base sm:grid-cols-2">
                <Row label="Last heartbeat">
                  {device.lastHeartbeatAt ? (
                    <>
                      {FormatDateTime(device.lastHeartbeatAt)}
                      <span className="ml-2 text-sm text-slate-500">
                        {FormatAgo(device.lastHeartbeatAt, now)}
                      </span>
                    </>
                  ) : (
                    <span className="text-slate-400">Never</span>
                  )}
                </Row>
                <Row label="Last image">
                  {device.lastUploadAt ? (
                    <>
                      {FormatDateTime(device.lastUploadAt)}
                      <span className="ml-2 text-sm text-slate-500">
                        {FormatAgo(device.lastUploadAt, now)}
                      </span>
                    </>
                  ) : (
                    <span className="text-slate-400">Never</span>
                  )}
                </Row>
                <Row label="Battery">
                  <Telemetry value={device.battery} unit="%" />
                </Row>
                <Row label="Board temperature">
                  <Telemetry
                    value={device.temperature}
                    unit=" °C"
                    decimals={1}
                  />
                </Row>
                <Row label="Wi-Fi signal">
                  <Telemetry value={device.wifi} unit=" dBm" />
                </Row>
                <Row label="Firmware">
                  {device.firmwareVersion ?? "Unknown"}
                </Row>
              </dl>
              <p className="mt-4 text-sm text-slate-500">
                {telemetryAt
                  ? `Telemetry from the heartbeat received ${FormatDateTime(telemetryAt)}.`
                  : "This device hasn't sent any telemetry yet."}
              </p>
            </CardContent>
          </Card>
          <HealthAlertList
            alerts={alerts.filter((a) => a.deviceId === device.id)}
          />
        </div>
        <div className="xl:col-span-2">
          <DeviceActions device={device} units={units} />
        </div>
      </div>
    </div>
  );
}
