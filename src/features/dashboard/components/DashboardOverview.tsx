import { GetAlerts } from "@/features/alerts/api/AdminAlerts";
import { GetDevices } from "@/features/devices/api/AdminDevices";
import { GetCurrentRate } from "@/features/rates/api/AdminRates";
import { GetFlaggedReadings } from "@/features/readings/api/AdminReadings";
import { FormatDateTime } from "@/lib/FormatDate";
import { AlertList } from "./AlertList";
import { DeviceSummary } from "./DeviceSummary";
import { RateCard } from "./RateCard";
import { ReviewQueue } from "./ReviewQueue";
import { STAT_ICONS, StatCards, type Stat } from "./StatCards";

/** The admin's home page: headline numbers, readings to review, a device summary, alerts and the reference rate. */
export async function DashboardOverview() {
  const [readings, devices, rate, alerts] = await Promise.all([
    GetFlaggedReadings(),
    GetDevices(),
    GetCurrentRate(),
    GetAlerts(),
  ]);
  const critical = alerts.filter((a) => a.severity === "CRITICAL").length;
  const now = new Date().toISOString();
  const states = devices.map((d) => d.connectionState);
  const offline = states.filter((s) => s === "OFFLINE").length;
  // Online only counts devices that are reporting and still have a valid key.
  const online = devices.filter(
    (d, i) => states[i] === "ONLINE" && !d.keyRevoked
  ).length;
  const needCheck = devices.length - online - offline;

  const stats: Stat[] = [
    {
      label: "Devices online",
      value: `${online} / ${devices.length}`,
      detail:
        devices.length === 0
          ? "No devices registered yet"
          : offline > 0
            ? `${offline} offline${needCheck > 0 ? `, ${needCheck} need a check` : ""}`
            : needCheck > 0
              ? `${needCheck} need a check`
              : "All devices reporting",
      icon: STAT_ICONS.devices,
      tone:
        devices.length === 0
          ? "neutral"
          : offline > 0
            ? "bad"
            : needCheck > 0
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
      value: String(alerts.length),
      detail:
        alerts.length === 0
          ? "No device problems"
          : critical > 0
            ? `${critical} critical`
            : "All warnings",
      icon: STAT_ICONS.alerts,
      tone: critical > 0 ? "bad" : alerts.length > 0 ? "warn" : "good",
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
      <header className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Dashboard
        </h1>
        <p className="text-sm text-slate-500">
          System status as of {FormatDateTime(now)}
        </p>
      </header>

      <StatCards stats={stats} />

      {/* Cards in the same row stretch to the same height, so no column is left with empty space. */}
      <div className="grid gap-6 xl:grid-cols-3">
        <ReviewQueue readings={readings} className="xl:col-span-2" />
        <DeviceSummary devices={devices} now={now} />
        <AlertList alerts={alerts} className="xl:col-span-2" />
        <RateCard rate={rate} />
      </div>
    </div>
  );
}
