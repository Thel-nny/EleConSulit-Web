/** Shapes for the admin dashboard. Field names follow the backend models so real data can replace the mock. */

export type DeviceStatus = "ONLINE" | "WARNING" | "OFFLINE";

export type Device = {
  id: string;
  serialNumber: string;
  propertyName: string;
  roomName: string;
  status: DeviceStatus;
  /** Last successful image upload, ISO 8601. */
  lastSeenAt: string;
  firmwareVersion: string;
  /** Uploads received today; the device captures every 30 minutes. */
  uploadsToday: number;
  issue?: string;
};

/** Validation rules from the reading pipeline (AD-1). */
export type ValidationRule = "R1" | "R2" | "R3" | "R4";

export type FlaggedReading = {
  id: string;
  propertyName: string;
  roomName: string;
  deviceSerial: string;
  capturedAt: string;
  /** What OCR read; null when nothing could be read. Never shown as confirmed. */
  ocrKwh: string | null;
  previousValidKwh: string;
  /** OCR confidence, 0 to 100. */
  confidence: number;
  failedRule: ValidationRule;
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
