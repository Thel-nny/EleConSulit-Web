import { notFound } from "next/navigation";
import { ToDevice, type ApiDevice } from "@/features/devices/api/AdminDevices";
import type {
  AlertSeverity,
  HealthAlert,
  HealthAlertType,
} from "@/features/devices/Types";
import { AdminRequest } from "@/lib/AdminSession";
import { ApiError } from "@/lib/api-client";
import type { AlertDetail, Freshness } from "../Types";

export type AlertStatus = "open" | "resolved" | "all";

/** An alert as GET /v1/admin/alerts returns it. */
type ApiAlert = {
  id: string;
  alert_type: HealthAlertType;
  severity: AlertSeverity;
  message: string;
  details: Record<string, unknown> | null;
  device_id: string;
  device_serial: string;
  unit_id: string | null;
  unit_name: string | null;
  property_id: string | null;
  property_name: string | null;
  opened_at: string;
  resolved_at: string | null;
  resolved_by_email: string | null;
};

type ApiAlertDetail = ApiAlert & {
  device: ApiDevice;
  heartbeats: {
    received_at: string;
    reported_at: string | null;
    battery_pct: number | null;
    board_temp_c: string | null;
    wifi_rssi: number | null;
    firmware_version: string | null;
  }[];
  last_upload: {
    reading_id: string;
    captured_at: string;
    received_at: string;
    status: string;
  } | null;
  telemetry_status: Freshness;
  upload_status: Freshness;
  missing_values: string[];
};

function ToAlert(api: ApiAlert): HealthAlert {
  return {
    id: api.id,
    type: api.alert_type,
    severity: api.severity,
    title: api.message,
    deviceId: api.device_id,
    deviceSerial: api.device_serial,
    roomName: api.unit_name,
    propertyName: api.property_name,
    raisedAt: api.opened_at,
    resolvedAt: api.resolved_at,
    resolvedByEmail: api.resolved_by_email,
  };
}

/** Alerts newest first, with the device and where it was installed. */
export async function GetAlerts(
  status: AlertStatus = "open"
): Promise<HealthAlert[]> {
  const rows = await AdminRequest<ApiAlert[]>(
    `/v1/admin/alerts?status=${status}&limit=200`
  );
  return rows.map(ToAlert);
}

/** One alert with the device's recorded telemetry and last upload. */
export async function GetAlert(id: string): Promise<AlertDetail> {
  try {
    const api = await AdminRequest<ApiAlertDetail>(
      `/v1/admin/alerts/${encodeURIComponent(id)}`
    );
    return {
      ...ToAlert(api),
      details: api.details,
      device: ToDevice(api.device),
      heartbeats: api.heartbeats.map((h) => ({
        receivedAt: h.received_at,
        reportedAt: h.reported_at,
        battery: h.battery_pct,
        temperature: h.board_temp_c === null ? null : Number(h.board_temp_c),
        wifi: h.wifi_rssi,
        firmwareVersion: h.firmware_version,
      })),
      lastUpload: api.last_upload && {
        readingId: api.last_upload.reading_id,
        capturedAt: api.last_upload.captured_at,
        receivedAt: api.last_upload.received_at,
        status: api.last_upload.status,
      },
      telemetryStatus: api.telemetry_status,
      uploadStatus: api.upload_status,
      missingValues: api.missing_values,
    };
  } catch (error) {
    // 422: the id isn't a valid UUID.
    if (error instanceof ApiError && [404, 422].includes(error.status))
      notFound();
    throw error;
  }
}
