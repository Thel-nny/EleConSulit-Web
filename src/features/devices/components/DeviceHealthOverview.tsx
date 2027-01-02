import { FormatDateTime } from "@/lib/FormatDate";
import { MOCK_AS_OF } from "@/lib/SampleData";
import { cn } from "@/lib/utils";
import { GetConnectionState } from "../DeviceHealth";
import { MOCK_DEVICE_HEALTH, MOCK_HEALTH_ALERTS } from "../data/MockDevices";
import type { ConnectionState } from "../Types";
import { DeviceHealthTable } from "./DeviceHealthTable";
import { HealthAlertList } from "./HealthAlertList";

/** The Devices page: connection state, health values and alerts for every camera. */
export function DeviceHealthOverview() {
  const devices = MOCK_DEVICE_HEALTH;
  const alerts = MOCK_HEALTH_ALERTS;
  const count = (state: ConnectionState) =>
    devices.filter((d) => GetConnectionState(d, MOCK_AS_OF) === state).length;

  const summary = [
    { label: "Online", value: count("ONLINE"), className: "text-emerald-700" },
    {
      label: "Missing uploads",
      value: count("MISSING_UPLOADS"),
      className: "text-amber-700",
    },
    { label: "Offline", value: count("OFFLINE"), className: "text-red-700" },
    { label: "Open alerts", value: alerts.length, className: "text-slate-900" },
  ];

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Devices
        </h1>
        <p className="text-sm text-slate-500">
          Camera health as of {FormatDateTime(MOCK_AS_OF)}
        </p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {summary.map((item) => (
          <div
            key={item.label}
            className="rounded-xl bg-white p-4 ring-1 ring-slate-900/5"
          >
            <p className="text-sm text-slate-500">{item.label}</p>
            <p
              className={cn(
                "mt-1 text-2xl font-bold tabular-nums",
                item.className
              )}
            >
              {item.value}
            </p>
          </div>
        ))}
      </div>

      <HealthAlertList alerts={alerts} devices={devices} />
      <DeviceHealthTable devices={devices} alerts={alerts} asOf={MOCK_AS_OF} />
    </div>
  );
}
