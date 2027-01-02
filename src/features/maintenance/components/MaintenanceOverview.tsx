import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { TableFilters } from "@/components/table/TableFilters";
import { TablePagination } from "@/components/table/TablePagination";
import { GetAlerts } from "@/features/alerts/api/AdminAlerts";
import { GetDevices } from "@/features/devices/api/AdminDevices";
import { FormatDateTime, TodayInManila } from "@/lib/FormatDate";
import { GetParam, Paginate, type SearchParams } from "@/lib/Paginate";
import { cn } from "@/lib/utils";
import { GetDraftRecords } from "../DraftRecords";
import { ACTION_LABELS, type MaintenanceAction } from "../Types";
import { RecordMaintenanceForm } from "./RecordMaintenanceForm";

const BASE_PATH = "/maintenance";

/** The Maintenance page: devices that need a visit, the form to record work, and past work. Draft. */
export async function MaintenanceOverview({
  params,
}: {
  params: SearchParams;
}) {
  const [devices, alerts] = await Promise.all([GetDevices(), GetAlerts()]);
  const now = new Date().toISOString();
  const records = GetDraftRecords(now).sort((a, b) =>
    b.doneAt.localeCompare(a.doneAt)
  );

  const needVisit = devices.filter(
    (d) => d.connectionState !== "ONLINE" || d.keyRevoked
  ).length;
  const monthStart = TodayInManila().slice(0, 8) + "01";
  const thisMonth = records.filter(
    (r) => r.doneAt.slice(0, 10) >= monthStart
  ).length;

  const device = GetParam(params, "device");
  const action = GetParam(params, "action");
  const result = Paginate(
    records
      .filter((r) => !device || r.deviceSerial === device)
      .filter((r) => !action || r.action === action),
    GetParam(params, "page")
  );
  const serials = [...new Set(records.map((r) => r.deviceSerial))].sort();

  // Zero stays grey; a count above zero takes its colour.
  const summary = [
    {
      label: "Devices that need a visit",
      value: String(needVisit),
      tone: needVisit > 0 ? "text-red-700" : "text-slate-400",
      detail: "Offline, missing uploads or key revoked",
    },
    {
      label: "Open alerts",
      value: String(alerts.length),
      tone: alerts.length > 0 ? "text-red-700" : "text-slate-400",
      detail: "Device problems waiting for a fix",
    },
    {
      label: "Records this month",
      value: String(thisMonth),
      tone: thisMonth > 0 ? "text-teal-700" : "text-slate-400",
      detail: "Since the 1st of the month",
    },
  ];

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Maintenance
        </h1>
        <p className="text-sm text-slate-500">
          Work done on the cameras: repositioning, cleaning, replacements and
          firmware updates.
        </p>
      </header>

      <div className="grid gap-4 sm:grid-cols-3">
        {summary.map((item) => (
          <div
            key={item.label}
            className="rounded-xl bg-white p-4 ring-1 ring-slate-900/5"
          >
            <p className="text-sm text-slate-500">{item.label}</p>
            <p
              className={cn("mt-1 text-2xl font-bold tabular-nums", item.tone)}
            >
              {item.value}
            </p>
            <p className="mt-1 text-sm text-slate-500">{item.detail}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <Card className="gap-5 bg-white xl:col-span-2">
          <CardHeader>
            <CardTitle className="text-base font-semibold">
              Maintenance history
            </CardTitle>
            <CardDescription>
              Newest first. Records can&apos;t be edited or deleted.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 px-0">
            <div className="px-4">
              <TableFilters
                basePath={BASE_PATH}
                filters={[
                  {
                    name: "device",
                    label: "Device",
                    value: device,
                    options: serials.map((s) => ({ value: s, label: s })),
                  },
                  {
                    name: "action",
                    label: "Work done",
                    value: action,
                    options: (
                      Object.keys(ACTION_LABELS) as MaintenanceAction[]
                    ).map((a) => ({ value: a, label: ACTION_LABELS[a] })),
                  },
                ]}
              />
            </div>

            {result.total === 0 ? (
              <p className="py-4 text-center text-base text-slate-500">
                No records match these filters.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-base">
                  <thead>
                    <tr className="border-y border-slate-100 bg-slate-50/60 text-left text-sm whitespace-nowrap text-slate-500">
                      <th className="px-4 py-2.5 font-medium">Done</th>
                      <th className="px-4 py-2.5 font-medium">Device</th>
                      <th className="w-full px-4 py-2.5 font-medium">
                        Work done
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {result.rows.map((record) => (
                      <tr key={record.id} className="align-top">
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <p className="text-slate-900">
                            {FormatDateTime(record.doneAt)}
                          </p>
                          <p className="mt-0.5 text-sm text-slate-500">
                            {record.recordedBy}
                          </p>
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <p className="font-medium text-slate-900">
                            {record.deviceSerial}
                          </p>
                          <p className="mt-0.5 text-sm text-slate-500">
                            {record.location ?? "Not paired"}
                          </p>
                        </td>
                        <td className="px-4 py-3.5">
                          <p className="font-medium text-slate-900">
                            {ACTION_LABELS[record.action]}
                          </p>
                          <p className="mt-0.5 text-sm text-slate-600">
                            {record.notes}
                          </p>
                          {record.resolvedAlert ? (
                            <p className="mt-0.5 text-sm text-emerald-700">
                              Resolved: {record.resolvedAlert}
                            </p>
                          ) : null}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <div className="px-4">
              <TablePagination
                basePath={BASE_PATH}
                params={{ device, action }}
                result={result}
              />
            </div>
          </CardContent>
        </Card>

        <RecordMaintenanceForm
          className="self-start"
          today={TodayInManila()}
          devices={devices.map((d) => ({
            id: d.id,
            label: d.roomName
              ? `${d.serialNumber} · ${d.propertyName} · ${d.roomName}`
              : `${d.serialNumber} · not paired`,
          }))}
        />
      </div>
    </div>
  );
}
