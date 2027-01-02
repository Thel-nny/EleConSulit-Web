import { AdminRequest } from "@/lib/AdminSession";
import type { ConnectionState, DeviceHealth, Reported } from "../Types";

/** A device as GET /v1/admin/devices returns it. */
export type ApiDevice = {
  id: string;
  serial_number: string;
  unit_id: string | null;
  unit_name: string | null;
  property_name: string | null;
  firmware_version: string | null;
  key_revoked: boolean;
  last_seen_at: string | null;
  last_upload_at: string | null;
  connection_state: ConnectionState;
  battery_pct: number | null;
  board_temp_c: string | null;
  wifi_rssi: number | null;
  telemetry_at: string | null;
  open_alerts: number;
};

function Telemetry(
  value: number | string | null,
  at: string | null
): Reported<number> {
  return value === null || at === null
    ? null
    : { value: Number(value), reportedAt: at };
}

export function ToDevice(row: ApiDevice): DeviceHealth {
  return {
    id: row.id,
    serialNumber: row.serial_number,
    propertyName: row.property_name,
    roomName: row.unit_name,
    firmwareVersion: row.firmware_version,
    keyRevoked: row.key_revoked,
    connectionState: row.connection_state,
    // last_seen_at is updated on every heartbeat.
    lastHeartbeatAt: row.last_seen_at,
    lastUploadAt: row.last_upload_at,
    uploadsToday: null,
    battery: Telemetry(row.battery_pct, row.telemetry_at),
    temperature: Telemetry(row.board_temp_c, row.telemetry_at),
    wifi: Telemetry(row.wifi_rssi, row.telemetry_at),
    openAlerts: row.open_alerts,
  };
}

/** Every device with its latest telemetry. Values a device never reported stay null. */
export async function GetDevices(): Promise<DeviceHealth[]> {
  const rows = await AdminRequest<ApiDevice[]>("/v1/admin/devices");
  return rows.map(ToDevice);
}
