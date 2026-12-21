import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { FormatDateTime } from "@/lib/FormatDate";
import { EXPECTED_UPLOADS_PER_DAY } from "@/features/devices/DeviceHealth";
import type { Device } from "../Types";
import { DeviceStatusBadge } from "./DeviceStatusBadge";

/** Every ESP32-S3-CAM device, with its last successful upload. */
export function DeviceTable({ devices }: { devices: Device[] }) {
  return (
    <Card className="bg-white">
      <CardHeader>
        <CardTitle className="font-semibold">Devices</CardTitle>
        <CardDescription>
          Each device photographs its submeter every 30 minutes.
        </CardDescription>
      </CardHeader>
      <CardContent className="px-0">
        {devices.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-500">
            No devices are registered yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-left text-xs text-slate-500">
                  <th className="px-4 py-2 font-medium">Device</th>
                  <th className="px-4 py-2 font-medium">Location</th>
                  <th className="px-4 py-2 font-medium">Status</th>
                  <th className="px-4 py-2 font-medium">Last upload</th>
                  <th className="px-4 py-2 text-right font-medium">
                    Uploads today
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {devices.map((device) => (
                  <tr key={device.id} className="align-top">
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-900">
                        {device.serialNumber}
                      </p>
                      <p className="text-xs text-slate-500">
                        Firmware {device.firmwareVersion ?? "unknown"}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      {device.roomName ? (
                        <>
                          <p className="text-slate-900">{device.roomName}</p>
                          <p className="text-xs text-slate-500">
                            {device.propertyName}
                          </p>
                        </>
                      ) : (
                        <span className="text-slate-400">Not paired</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <DeviceStatusBadge status={device.status} />
                      {device.issue ? (
                        <p className="mt-1 text-xs text-slate-500">
                          {device.issue}
                        </p>
                      ) : null}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-slate-700">
                      {device.lastSeenAt
                        ? FormatDateTime(device.lastSeenAt)
                        : "Never"}
                    </td>
                    <td className="px-4 py-3 text-right text-slate-700 tabular-nums">
                      {device.uploadsToday === null ? (
                        <span className="text-slate-400">—</span>
                      ) : (
                        <>
                          {device.uploadsToday}
                          <span className="text-slate-400">
                            {" "}
                            / {EXPECTED_UPLOADS_PER_DAY}
                          </span>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
