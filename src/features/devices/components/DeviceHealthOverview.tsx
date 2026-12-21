import { FormatDateTime } from "@/lib/FormatDate";
import { cn } from "@/lib/utils";
import { GetDevices } from "../api/AdminDevices";
import { GetConnectionState } from "../DeviceHealth";
import type { ConnectionState } from "../Types";
import { DeviceHealthTable } from "./DeviceHealthTable";
import { HealthAlertList } from "./HealthAlertList";

/** The Devices page: connection state and health values for every camera. */
export async function DeviceHealthOverview() {
  const devices = await GetDevices();
  const asOf = new Date().toISOString();
  const count = (state: ConnectionState) =>
    devices.filter((d) => GetConnectionState(d, asOf) === state).length;

  const summary = [
    { label: "Online", value: count("ONLINE"), className: "text-emerald-700" },
    {
      label: "Missing uploads",
      value: count("MISSING_UPLOADS"),
      className: "text-amber-700",
    },
    { label: "Offline", value: count("OFFLINE"), className: "text-red-700" },
    { label: "Open alerts", value: "—", className: "text-slate-400" },
  ];

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Devices
        </h1>
        <p className="text-sm text-slate-500">
          Camera health as of {FormatDateTime(asOf)}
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

      <HealthAlertList
        alerts={[]}
        devices={devices}
        emptyText="Device alerts aren't tracked by the backend yet."
      />
      {devices.length === 0 ? (
        <p className="rounded-xl bg-white p-6 text-center text-sm text-slate-500 ring-1 ring-slate-900/5">
          No devices are registered yet.
        </p>
      ) : (
        <DeviceHealthTable devices={devices} alerts={[]} asOf={asOf} />
      )}
    </div>
  );
}
