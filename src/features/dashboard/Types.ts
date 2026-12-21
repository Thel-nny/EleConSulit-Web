/** Shapes for the admin dashboard, built from the admin endpoints. */

export type DeviceStatus = "ONLINE" | "WARNING" | "OFFLINE";

export type Device = {
  id: string;
  serialNumber: string;
  /** Null while the device isn't paired with a room. */
  propertyName: string | null;
  roomName: string | null;
  status: DeviceStatus;
  /** Last contact or upload, ISO 8601; null if the device has never been heard from. */
  lastSeenAt: string | null;
  firmwareVersion: string | null;
  /** Null until the backend counts uploads per day. */
  uploadsToday: number | null;
  issue?: string;
};

export type AlertSeverity = "CRITICAL" | "WARNING";

export type DeviceAlert = {
  id: string;
  severity: AlertSeverity;
  title: string;
  deviceSerial: string;
  location: string;
  raisedAt: string;
};

export type ReferenceRate = {
  provider: string;
  /** PHP per kWh, 4 decimals like the backend. */
  ratePerKwh: string;
  effectiveFrom: string;
  updatedBy: string;
};
