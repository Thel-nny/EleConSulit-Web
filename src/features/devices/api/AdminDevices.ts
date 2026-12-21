import { AdminRequest } from "@/lib/AdminSession";
import type { DeviceHealth } from "../Types";

/** A device as GET /v1/admin/devices returns it. */
type ApiDevice = {
  id: string;
  serial_number: string;
  unit_id: string | null;
  unit_name: string | null;
  property_name: string | null;
  firmware_version: string | null;
  key_revoked: boolean;
  last_seen_at: string | null;
  last_upload_at: string | null;
};

/** Every device. The backend has no health readings yet, so those stay empty rather than invented. */
export async function GetDevices(): Promise<DeviceHealth[]> {
  const rows = await AdminRequest<ApiDevice[]>("/v1/admin/devices");
  return rows.map((row) => ({
    id: row.id,
    serialNumber: row.serial_number,
    propertyName: row.property_name,
    roomName: row.unit_name,
    firmwareVersion: row.firmware_version,
    keyRevoked: row.key_revoked,
    // last_seen_at is updated on every contact, so it stands in for the heartbeat.
    lastHeartbeatAt: row.last_seen_at,
    lastUploadAt: row.last_upload_at,
    uploadsToday: null,
    battery: null,
    temperature: null,
  }));
}
