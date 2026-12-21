import { GetDevices } from "@/features/devices/api/AdminDevices";
import { GetConnectionState } from "@/features/devices/DeviceHealth";
import type { DeviceHealth } from "@/features/devices/Types";
import { GetFlaggedReadings } from "@/features/readings/api/AdminReadings";
import { FormatAgo, FormatDateTime } from "@/lib/FormatDate";
import { GetCurrentRate } from "../api/AdminRates";
import type { Device } from "../Types";
import { AlertList } from "./AlertList";
import { DeviceTable } from "./DeviceTable";
import { RateCard } from "./RateCard";
import { ReviewQueue } from "./ReviewQueue";
import { STAT_ICONS, StatCards, type Stat } from "./StatCards";

function ToDashboardDevice(device: DeviceHealth, now: string): Device {
  const state = GetConnectionState(device, now);
  const lastSeenAt = device.lastUploadAt ?? device.lastHeartbeatAt;
  return {
    id: device.id,
    serialNumber: device.serialNumber,
    propertyName: device.propertyName,
    roomName: device.roomName,
    status:
      state === "OFFLINE"
        ? "OFFLINE"
        : state === "ONLINE" && !device.keyRevoked
          ? "ONLINE"
          : "WARNING",
    lastSeenAt,
    firmwareVersion: device.firmwareVersion,
    uploadsToday: device.uploadsToday,
    issue: device.keyRevoked
      ? "Key revoked"
      : state === "OFFLINE"
        ? lastSeenAt
          ? `No contact for ${FormatAgo(lastSeenAt, now).replace(" ago", "")}`
          : "Never connected"
        : state === "MISSING_UPLOADS"
          ? "Missing uploads"
          : undefined,
  };
}

/** The admin's home page: device health, readings to review, alerts and the reference rate. */
export async function DashboardOverview() {
  const [readings, deviceHealth, rate] = await Promise.all([
    GetFlaggedReadings(),
    GetDevices(),
    GetCurrentRate(),
  ]);
  const now = new Date().toISOString();
  const devices = deviceHealth.map((d) => ToDashboardDevice(d, now));
  const online = devices.filter((d) => d.status === "ONLINE").length;
  const offline = devices.filter((d) => d.status === "OFFLINE").length;

  const stats: Stat[] = [
    {
      label: "Devices online",
      value: `${online} / ${devices.length}`,
      detail:
        devices.length === 0
          ? "No devices registered yet"
          : offline > 0
            ? `${offline} offline, ${devices.length - online - offline} need a check`
            : online < devices.length
              ? `${devices.length - online} need a check`
              : "All devices reporting",
      icon: STAT_ICONS.devices,
      tone:
        devices.length === 0
          ? "neutral"
          : offline > 0
            ? "bad"
            : online < devices.length
              ? "warn"
              : "good",
    },
    {
      label: "Readings to review",
      value: String(readings.length),
      detail: "Flagged by the validation rules",
      icon: STAT_ICONS.review,
      tone: readings.length > 0 ? "warn" : "good",
    },
    {
      label: "Open alerts",
      value: "—",
      detail: "Not tracked by the backend yet",
      icon: STAT_ICONS.alerts,
      tone: "neutral",
    },
    {
      label: "Uploads today",
      value: "—",
      detail: "Not counted by the backend yet",
      icon: STAT_ICONS.uploads,
      tone: "neutral",
    },
  ];

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Dashboard
        </h1>
        <p className="text-sm text-slate-500">
          System status as of {FormatDateTime(now)}
        </p>
      </header>

      <StatCards stats={stats} />

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <ReviewQueue readings={readings} />
        </div>
        <div className="space-y-6">
          <AlertList
            alerts={[]}
            emptyText="Device alerts aren't tracked by the backend yet."
          />
          <RateCard rate={rate} />
        </div>
      </div>

      <DeviceTable devices={devices} />
    </div>
  );
}
