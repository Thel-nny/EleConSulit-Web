/** Shapes for device health (CAP-49). Planned source: GET /v1/admin/devices and /v1/admin/alerts. */

/** A value the device reported, with when it reported it; null if it never has. */
export type Reported<T> = { value: T; reportedAt: string } | null;

export type DeviceHealth = {
  id: string;
  serialNumber: string;
  propertyName: string;
  roomName: string;
  firmwareVersion: string;
  /** Last heartbeat, ISO 8601; null if the device has never checked in. */
  lastHeartbeatAt: string | null;
  /** Last image received, ISO 8601. */
  lastUploadAt: string | null;
  uploadsToday: number;
  /** Backup battery, percent. Null when the device has no battery or hasn't reported. */
  battery: Reported<number>;
  /** Board temperature, °C. */
  temperature: Reported<number>;
};

/** Derived from the timestamps, never from invented live values. */
export type ConnectionState = "ONLINE" | "MISSING_UPLOADS" | "OFFLINE";

export type HealthAlertType = "OFFLINE" | "THERMAL" | "ALIGNMENT" | "TAMPER";

export type HealthAlert = {
  id: string;
  type: HealthAlertType;
  severity: "CRITICAL" | "WARNING";
  deviceId: string;
  title: string;
  raisedAt: string;
};
