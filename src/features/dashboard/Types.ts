/** Shapes for the admin dashboard, built from the admin endpoints. */

export type AlertSeverity = "CRITICAL" | "WARNING";

export type DeviceAlert = {
  id: string;
  severity: AlertSeverity;
  title: string;
  deviceSerial: string;
  location: string;
  raisedAt: string;
};
