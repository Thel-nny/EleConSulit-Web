import Link from "next/link";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { GetConnectionState } from "@/features/devices/DeviceHealth";
import { ConnectionBadge } from "@/features/devices/components/ConnectionBadge";
import type { DeviceHealth } from "@/features/devices/Types";
import { FormatAgo } from "@/lib/FormatDate";
import { cn } from "@/lib/utils";

/** How many problem devices the dashboard lists; the rest are on the Devices page. */
const SHOWN = 5;

/** Device counts by state, then the devices that need attention. The full list is on the Devices page. */
export function DeviceSummary({
  devices,
  now,
  className,
}: {
  devices: DeviceHealth[];
  now: string;
  className?: string;
}) {
  const withState = devices.map((device) => ({
    device,
    state: GetConnectionState(device, now),
  }));
  const count = (state: string) =>
    withState.filter((d) => d.state === state).length;
  const revoked = devices.filter((d) => d.keyRevoked).length;

  // Zero stays grey; a count above zero takes the state's colour.
  const counts = [
    { label: "Online", value: count("ONLINE"), tone: "text-emerald-700" },
    {
      label: "Missing uploads",
      value: count("MISSING_UPLOADS"),
      tone: "text-amber-700",
    },
    { label: "Offline", value: count("OFFLINE"), tone: "text-red-700" },
    { label: "Key revoked", value: revoked, tone: "text-red-700" },
  ];

  // Offline first, then missing uploads, then revoked keys.
  const rank = { OFFLINE: 0, MISSING_UPLOADS: 1, ONLINE: 2 };
  const attention = withState
    .filter((d) => d.state !== "ONLINE" || d.device.keyRevoked)
    .sort((a, b) => rank[a.state] - rank[b.state]);

  return (
    <Card className={cn("gap-5 bg-white", className)}>
      <CardHeader>
        <CardTitle className="text-base font-semibold">Devices</CardTitle>
        <CardDescription>
          {devices.length} registered. Each one photographs its submeter every
          30 minutes.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col gap-4">
        <dl className="grid grid-cols-2 gap-3">
          {counts.map((item) => (
            <div
              key={item.label}
              className="rounded-lg bg-slate-50 px-3 py-2.5"
            >
              <dt className="text-sm text-slate-500">{item.label}</dt>
              <dd
                className={cn(
                  "text-xl font-bold tabular-nums",
                  item.value > 0 ? item.tone : "text-slate-400"
                )}
              >
                {item.value}
              </dd>
            </div>
          ))}
        </dl>

        <div className="space-y-2">
          <p className="text-sm font-medium text-slate-900">Needs attention</p>
          {attention.length === 0 ? (
            <p className="text-base text-slate-500">
              {devices.length === 0
                ? "No devices are registered yet."
                : "All devices are reporting."}
            </p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {attention.slice(0, SHOWN).map(({ device, state }) => {
                const lastSeen = device.lastUploadAt ?? device.lastHeartbeatAt;
                return (
                  <li
                    key={device.id}
                    className="flex items-start justify-between gap-3 py-2.5"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-base font-medium text-slate-900">
                        {device.serialNumber}
                      </p>
                      <p className="mt-0.5 truncate text-sm text-slate-500">
                        {device.roomName
                          ? `${device.propertyName} · ${device.roomName}`
                          : "Not paired"}
                        {lastSeen ? ` · ${FormatAgo(lastSeen, now)}` : ""}
                      </p>
                    </div>
                    {device.keyRevoked ? (
                      <span className="rounded-full bg-red-50 px-2 py-0.5 text-xs font-medium whitespace-nowrap text-red-700">
                        Key revoked
                      </span>
                    ) : (
                      <ConnectionBadge state={state} />
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <Link
          href="/devices"
          className="mt-auto text-sm font-medium text-teal-700 hover:underline"
        >
          View all devices
        </Link>
      </CardContent>
    </Card>
  );
}
