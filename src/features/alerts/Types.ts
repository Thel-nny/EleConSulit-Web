import type { DeviceHealth, HealthAlert } from "@/features/devices/Types";

/** Source: GET /v1/admin/alerts/{id}. */

export type Freshness = "fresh" | "stale" | "none";

export type Heartbeat = {
  receivedAt: string;
  reportedAt: string | null;
  battery: number | null;
  temperature: number | null;
  wifi: number | null;
  firmwareVersion: string | null;
};

export type UploadReceipt = {
  readingId: string;
  capturedAt: string;
  receivedAt: string;
  status: string;
};

export type AlertDetail = HealthAlert & {
  details: Record<string, unknown> | null;
  /** The device as it is now. */
  device: DeviceHealth;
  /** Newest first, up to 12. */
  heartbeats: Heartbeat[];
  lastUpload: UploadReceipt | null;
  telemetryStatus: Freshness;
  uploadStatus: Freshness;
  /** Telemetry fields the newest heartbeat didn't include. */
  missingValues: string[];
};
