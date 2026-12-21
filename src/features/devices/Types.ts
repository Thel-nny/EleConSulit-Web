/** Shapes for device health. Source: GET /v1/admin/devices. Battery, temperature, upload counts and alerts aren't in the backend yet. */

/** A value the device reported, with when it reported it; null if it never has. */
export type Reported<T> = { value: T; reportedAt: string } | null;

export type DeviceHealth = {
  id: string;
  serialNumber: string;
  /** Null while the device isn't paired with a room. */
  propertyName: string | null;
  roomName: string | null;
  firmwareVersion: string | null;
  keyRevoked: boolean;
  /** Last heartbeat, ISO 8601; null if the device has never checked in. */
  lastHeartbeatAt: string | null;
  /** Last image received, ISO 8601. */
  lastUploadAt: string | null;
  /** Null until the backend counts them. */
  uploadsToday: number | null;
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
