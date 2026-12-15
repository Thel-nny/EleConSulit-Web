import { FormatDateTime } from "@/lib/FormatDate";
import {
  EXPECTED_UPLOADS_PER_DAY,
  MOCK_ALERTS,
  MOCK_AS_OF,
  MOCK_DEVICES,
  MOCK_FLAGGED_READINGS,
  MOCK_REFERENCE_RATE,
} from "../data/MockDashboard";
import { AlertList } from "./AlertList";
import { DeviceTable } from "./DeviceTable";
import { RateCard } from "./RateCard";
import { ReviewQueue } from "./ReviewQueue";
import { STAT_ICONS, StatCards, type Stat } from "./StatCards";

/** The admin's home page: device health, readings to review, alerts and the reference rate. */
export function DashboardOverview() {
  const devices = MOCK_DEVICES;
  const online = devices.filter((d) => d.status === "ONLINE").length;
  const offline = devices.filter((d) => d.status === "OFFLINE").length;
  const critical = MOCK_ALERTS.filter((a) => a.severity === "CRITICAL").length;
  const received = devices.reduce((sum, d) => sum + d.uploadsToday, 0);
  // Captures expected so far today, based on the time the data describes.
  const asOf = new Date(MOCK_AS_OF);
  const slotsSoFar =
    Math.floor(
      ((asOf.getUTCHours() + 8) % 24) * 2 + asOf.getUTCMinutes() / 30
    ) + 1;
  const expected =
    devices.length * Math.min(slotsSoFar, EXPECTED_UPLOADS_PER_DAY);

  const stats: Stat[] = [
    {
      label: "Devices online",
      value: `${online} / ${devices.length}`,
      detail:
        offline > 0
          ? `${offline} offline, ${devices.length - online - offline} need a check`
          : "All devices reporting",
      icon: STAT_ICONS.devices,
      tone: offline > 0 ? "bad" : online < devices.length ? "warn" : "good",
    },
    {
      label: "Readings to review",
      value: String(MOCK_FLAGGED_READINGS.length),
      detail: "Flagged by the validation rules",
      icon: STAT_ICONS.review,
      tone: MOCK_FLAGGED_READINGS.length > 0 ? "warn" : "good",
    },
    {
      label: "Open alerts",
      value: String(MOCK_ALERTS.length),
      detail: `${critical} critical`,
      icon: STAT_ICONS.alerts,
      tone: critical > 0 ? "bad" : MOCK_ALERTS.length > 0 ? "warn" : "good",
    },
    {
      label: "Uploads today",
      value: `${Math.round((received / expected) * 100)}%`,
      detail: `${received} of ${expected} expected so far`,
      icon: STAT_ICONS.uploads,
      tone: received / expected >= 0.95 ? "good" : "warn",
    },
  ];

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Dashboard
        </h1>
        <p className="text-sm text-slate-500">
          System status as of {FormatDateTime(MOCK_AS_OF)}
        </p>
      </header>

      <StatCards stats={stats} />

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <ReviewQueue readings={MOCK_FLAGGED_READINGS} />
        </div>
        <div className="space-y-6">
          <AlertList alerts={MOCK_ALERTS} />
          <RateCard rate={MOCK_REFERENCE_RATE} />
        </div>
      </div>

      <DeviceTable devices={devices} />
    </div>
  );
}
