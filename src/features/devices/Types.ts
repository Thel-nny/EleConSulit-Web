/** Shapes for device health. Source: GET /v1/admin/devices and /v1/admin/alerts. */

/** A value the device reported, with when it reported it; null if it never has. */
export type Reported<T> = { value: T; reportedAt: string } | null;

/** Worked out by the backend from the last heartbeat and last upload, never from invented live values. */
export type ConnectionState = "ONLINE" | "MISSING_UPLOADS" | "OFFLINE";

export type DeviceHealth = {
  id: string;
  serialNumber: string;
  /** Null while the device isn't paired with a room. */
  propertyName: string | null;
  roomName: string | null;
  firmwareVersion: string | null;
  keyRevoked: boolean;
  connectionState: ConnectionState;
  /** Last heartbeat, ISO 8601; null if the device has never checked in. */
  lastHeartbeatAt: string | null;
  /** Last image received, ISO 8601. */
  lastUploadAt: string | null;
  /** Null until the backend counts them. */
  uploadsToday: number | null;
  /** Backup battery, percent, from the newest heartbeat. */
  battery: Reported<number>;
  /** Board temperature, °C. */
  temperature: Reported<number>;
  /** Wi-Fi signal, dBm. */
  wifi: Reported<number>;
  openAlerts: number;
};

export type HealthAlertType =
  "OFFLINE" | "MISSING_UPLOADS" | "THERMAL" | "ALIGNMENT" | "TAMPER";

export type AlertSeverity = "CRITICAL" | "WARNING";

export type HealthAlert = {
  id: string;
  type: HealthAlertType;
  severity: AlertSeverity;
  title: string;
  deviceId: string;
  deviceSerial: string;
  /** Where the device was installed when the alert opened; null if it was unpaired. */
  roomName: string | null;
  propertyName: string | null;
  raisedAt: string;
  resolvedAt: string | null;
  /** Null when the system resolved it. */
  resolvedByEmail: string | null;
};
