import { TableFilters } from "@/components/table/TableFilters";
import { TablePagination } from "@/components/table/TablePagination";
import { FormatDateTime } from "@/lib/FormatDate";
import { GetParam, Paginate, type SearchParams } from "@/lib/Paginate";
import { cn } from "@/lib/utils";
import { GetDevices } from "../api/AdminDevices";
import { GetConnectionState } from "../DeviceHealth";
import type { ConnectionState } from "../Types";
import { DeviceHealthTable } from "./DeviceHealthTable";
import { HealthAlertList } from "./HealthAlertList";

const BASE_PATH = "/devices";

const STATE_OPTIONS: { value: ConnectionState; label: string }[] = [
  { value: "ONLINE", label: "Online" },
  { value: "MISSING_UPLOADS", label: "Missing uploads" },
  { value: "OFFLINE", label: "Offline" },
];

/** The Devices page: connection state and health values for every camera. */
export async function DeviceHealthOverview({
  params,
}: {
  params: SearchParams;
}) {
  const devices = await GetDevices();
  const asOf = new Date().toISOString();
  const count = (state: ConnectionState) =>
    devices.filter((d) => GetConnectionState(d, asOf) === state).length;

  const property = GetParam(params, "property");
  const status = GetParam(params, "status");
  const filtered = devices
    .filter((d) => !property || d.propertyName === property)
    .filter((d) => !status || GetConnectionState(d, asOf) === status);
  const result = Paginate(filtered, GetParam(params, "page"));
  const properties = [
    ...new Set(
      devices.flatMap((d) => (d.propertyName ? [d.propertyName] : []))
    ),
  ].sort();

  // Zero stays grey; a count above zero takes the state's colour.
  const summary = [
    { label: "Online", value: count("ONLINE"), tone: "text-emerald-700" },
    {
      label: "Missing uploads",
      value: count("MISSING_UPLOADS"),
      tone: "text-amber-700",
    },
    { label: "Offline", value: count("OFFLINE"), tone: "text-red-700" },
    {
      label: "Key revoked",
      value: devices.filter((d) => d.keyRevoked).length,
      tone: "text-red-700",
    },
  ];

  return (
    <div className="space-y-6">
      <header className="space-y-1">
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
                item.value > 0 ? item.tone : "text-slate-400"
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
        <p className="rounded-xl bg-white p-6 text-center text-base text-slate-500 ring-1 ring-slate-900/5">
          No devices are registered yet.
        </p>
      ) : (
        <DeviceHealthTable
          devices={result.rows}
          alerts={[]}
          asOf={asOf}
          total={devices.length}
          filters={
            <TableFilters
              basePath={BASE_PATH}
              filters={[
                {
                  name: "property",
                  label: "Property",
                  value: property,
                  options: properties.map((p) => ({ value: p, label: p })),
                },
                {
                  name: "status",
                  label: "Connection",
                  value: status,
                  options: STATE_OPTIONS,
                },
              ]}
            />
          }
          pagination={
            <TablePagination
              basePath={BASE_PATH}
              params={{ property, status }}
              result={result}
            />
          }
        />
      )}
    </div>
  );
}
