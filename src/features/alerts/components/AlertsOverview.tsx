import Link from "next/link";
import { ChevronRight } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { TableFilters } from "@/components/table/TableFilters";
import { TablePagination } from "@/components/table/TablePagination";
import {
  ALERT_TYPE_LABELS,
  HealthAlertIcon,
} from "@/features/devices/components/HealthAlertIcon";
import type { HealthAlertType } from "@/features/devices/Types";
import { FormatAgo, FormatDateTime } from "@/lib/FormatDate";
import { GetParam, Paginate, type SearchParams } from "@/lib/Paginate";
import { cn } from "@/lib/utils";
import { GetAlerts } from "../api/AdminAlerts";
import { AlertLocation, AlertStatusBadge, SeverityBadge } from "./AlertBadges";

const BASE_PATH = "/alerts";

const VIEWS = [
  { value: "open", label: "Open" },
  { value: "resolved", label: "Resolved" },
  { value: "all", label: "All" },
] as const;

/** The Alerts page: device alerts with their device and property, newest first. */
export async function AlertsOverview({ params }: { params: SearchParams }) {
  const alerts = await GetAlerts("all");
  const now = new Date().toISOString();

  const view = VIEWS.some((v) => v.value === GetParam(params, "view"))
    ? GetParam(params, "view")
    : "open";
  const type = GetParam(params, "type");
  const severity = GetParam(params, "severity");
  const property = GetParam(params, "property");

  const open = alerts.filter((a) => !a.resolvedAt);
  const inView = (a: (typeof alerts)[number]) =>
    view === "all" || (view === "open" ? !a.resolvedAt : !!a.resolvedAt);
  const filtered = alerts
    .filter(inView)
    .filter((a) => !type || a.type === type)
    .filter((a) => !severity || a.severity === severity)
    .filter((a) => !property || a.propertyName === property);
  const result = Paginate(filtered, GetParam(params, "page"));
  const properties = [
    ...new Set(alerts.flatMap((a) => (a.propertyName ? [a.propertyName] : []))),
  ].sort();
  const counts = {
    open: open.length,
    resolved: alerts.length - open.length,
    all: alerts.length,
  };

  // Zero stays grey; a count above zero takes the severity's colour.
  const summary = [
    {
      label: "Open critical",
      value: open.filter((a) => a.severity === "CRITICAL").length,
      tone: "text-red-700",
    },
    {
      label: "Open warnings",
      value: open.filter((a) => a.severity === "WARNING").length,
      tone: "text-amber-700",
    },
    {
      label: "Devices affected",
      value: new Set(open.map((a) => a.deviceId)).size,
      tone: "text-slate-900",
    },
  ];

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Alerts
        </h1>
        <p className="text-sm text-slate-500">
          Missing uploads and device-health problems, as of{" "}
          {FormatDateTime(now)}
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

      <Card className="gap-5 bg-white">
        <CardHeader>
          <CardTitle className="text-base font-semibold">
            Device alerts
          </CardTitle>
          <CardDescription>
            Each alert shows the room and property the device was in when it was
            raised. Select one for its recorded telemetry.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 px-0">
          <nav className="flex gap-1 px-4" aria-label="Alert status">
            {VIEWS.map((v) => (
              <Link
                key={v.value}
                href={
                  v.value === "open"
                    ? BASE_PATH
                    : `${BASE_PATH}?view=${v.value}`
                }
                aria-current={view === v.value ? "page" : undefined}
                className={cn(
                  "rounded-lg px-3 py-1.5 text-sm font-medium",
                  view === v.value
                    ? "bg-teal-50 text-teal-800"
                    : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                )}
              >
                {v.label} ({counts[v.value]})
              </Link>
            ))}
          </nav>
          <div className="px-4">
            <TableFilters
              basePath={BASE_PATH}
              keep={{ view: view === "open" ? "" : view }}
              filters={[
                {
                  name: "type",
                  label: "Type",
                  value: type,
                  options: Object.entries(ALERT_TYPE_LABELS).map(
                    ([value, label]) => ({ value, label })
                  ),
                },
                {
                  name: "severity",
                  label: "Severity",
                  value: severity,
                  options: [
                    { value: "CRITICAL", label: "Critical" },
                    { value: "WARNING", label: "Warning" },
                  ],
                },
                {
                  name: "property",
                  label: "Property",
                  value: property,
                  options: properties.map((p) => ({ value: p, label: p })),
                },
              ]}
            />
          </div>

          {result.rows.length === 0 ? (
            <p className="py-8 text-center text-base text-slate-500">
              {alerts.length === 0
                ? "No device alerts have been raised."
                : view === "open" && !type && !severity && !property
                  ? "No open alerts. Every device is healthy."
                  : "No alerts match these filters."}
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-base">
                <thead>
                  <tr className="border-y border-slate-100 bg-slate-50/60 text-left text-sm whitespace-nowrap text-slate-500">
                    <th className="px-4 py-2.5 font-medium">Alert</th>
                    <th className="px-4 py-2.5 font-medium">Device</th>
                    <th className="px-4 py-2.5 font-medium">Severity</th>
                    <th className="px-4 py-2.5 font-medium">Raised</th>
                    <th className="px-4 py-2.5 font-medium">Status</th>
                    <th className="w-8 px-4 py-2.5" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {result.rows.map((alert) => (
                    <tr
                      key={alert.id}
                      className="group relative align-top hover:bg-slate-50/60"
                    >
                      <td className="px-4 py-3.5">
                        <div className="flex gap-3">
                          <HealthAlertIcon alert={alert} />
                          <div className="min-w-0">
                            {/* The link covers the whole row. */}
                            <Link
                              href={`${BASE_PATH}/${alert.id}`}
                              className="font-medium text-slate-900 after:absolute after:inset-0"
                            >
                              {alert.title}
                            </Link>
                            <p className="mt-0.5 text-sm text-slate-500">
                              {ALERT_TYPE_LABELS[alert.type as HealthAlertType]}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="text-slate-900">{alert.deviceSerial}</p>
                        <p className="mt-0.5 text-sm text-slate-500">
                          {AlertLocation(alert)}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <SeverityBadge severity={alert.severity} />
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <p className="text-slate-900">
                          {FormatDateTime(alert.raisedAt)}
                        </p>
                        <p className="mt-0.5 text-sm text-slate-500">
                          {FormatAgo(alert.raisedAt, now)}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <AlertStatusBadge alert={alert} />
                        {alert.resolvedAt ? (
                          <p className="mt-1 text-sm text-slate-500">
                            {FormatDateTime(alert.resolvedAt)}
                          </p>
                        ) : null}
                      </td>
                      <td className="px-4 py-3.5 text-slate-300 group-hover:text-slate-500">
                        <ChevronRight className="size-4" />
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
              params={{
                view: view === "open" ? "" : view,
                type,
                severity,
                property,
              }}
              result={result}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
