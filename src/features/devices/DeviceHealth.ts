import type { ConnectionState, DeviceHealth } from "./Types";

/** One capture every 30 minutes. */
export const EXPECTED_UPLOADS_PER_DAY = 48;

/** No heartbeat for this long means the device is offline. */
export const HEARTBEAT_LIMIT_MINUTES = 60;

/** Two missed 30-minute captures in a row count as missing uploads. */
export const UPLOAD_LIMIT_MINUTES = 60;

function MinutesSince(iso: string, now: string) {
  return (new Date(now).getTime() - new Date(iso).getTime()) / 60_000;
}

/** Works out the connection state from the last heartbeat and last upload. */
export function GetConnectionState(
  device: Pick<DeviceHealth, "lastHeartbeatAt" | "lastUploadAt">,
  now: string
): ConnectionState {
  if (
    !device.lastHeartbeatAt ||
    MinutesSince(device.lastHeartbeatAt, now) > HEARTBEAT_LIMIT_MINUTES
  )
    return "OFFLINE";
  if (
    !device.lastUploadAt ||
    MinutesSince(device.lastUploadAt, now) > UPLOAD_LIMIT_MINUTES
  )
    return "MISSING_UPLOADS";
  return "ONLINE";
}
