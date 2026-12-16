import { GetConnectionState } from "@/features/devices/DeviceHealth";
import {
  MOCK_DEVICE_HEALTH,
  MOCK_HEALTH_ALERTS,
} from "@/features/devices/data/MockDevices";
import { MOCK_REVIEW_READINGS } from "@/features/readings/data/MockReadings";
import { FormatAgo } from "@/lib/FormatDate";
import { MOCK_AS_OF } from "@/lib/SampleData";
import type {
  Device,
  DeviceAlert,
  FlaggedReading,
  ReferenceRate,
} from "../Types";

// Sample data until the backend has admin endpoints, built from the Devices and Reading review samples.

export { EXPECTED_UPLOADS_PER_DAY, MOCK_AS_OF } from "@/lib/SampleData";

export const MOCK_DEVICES: Device[] = MOCK_DEVICE_HEALTH.map((device) => {
  const state = GetConnectionState(device, MOCK_AS_OF);
  const alert = MOCK_HEALTH_ALERTS.find((a) => a.deviceId === device.id);
  const lastSeenAt =
    device.lastUploadAt ?? device.lastHeartbeatAt ?? MOCK_AS_OF;
  return {
    id: device.id,
    serialNumber: device.serialNumber,
    propertyName: device.propertyName,
    roomName: device.roomName,
    status:
      state === "OFFLINE"
        ? "OFFLINE"
        : state === "ONLINE" && !alert
          ? "ONLINE"
          : "WARNING",
    lastSeenAt,
    firmwareVersion: device.firmwareVersion,
    uploadsToday: device.uploadsToday,
    issue:
      state === "OFFLINE"
        ? `No contact for ${FormatAgo(lastSeenAt, MOCK_AS_OF).replace(" ago", "")}`
        : (alert?.title ??
          (state === "MISSING_UPLOADS" ? "Missing uploads" : undefined)),
  };
});

export const MOCK_FLAGGED_READINGS: FlaggedReading[] = MOCK_REVIEW_READINGS.map(
  (reading) => ({
    id: reading.id,
    propertyName: reading.propertyName,
    roomName: reading.roomName,
    deviceSerial: reading.deviceSerial,
    capturedAt: reading.capturedAt,
    ocrKwh: reading.ocrKwh,
    previousValidKwh: reading.previousValidKwh,
    confidence: reading.confidence,
    failedRule: reading.failedRule,
  })
);

export const MOCK_ALERTS: DeviceAlert[] = MOCK_HEALTH_ALERTS.map((alert) => {
  const device = MOCK_DEVICE_HEALTH.find((d) => d.id === alert.deviceId);
  return {
    id: alert.id,
    severity: alert.severity,
    title: alert.title,
    deviceSerial: device?.serialNumber ?? "Unknown device",
    location: device ? `${device.propertyName} · ${device.roomName}` : "",
    raisedAt: alert.raisedAt,
  };
});

export const MOCK_REFERENCE_RATE: ReferenceRate = {
  provider: "MORE Power",
  ratePerKwh: "14.2537",
  effectiveFrom: "2026-12-01",
  updatedBy: "System Admin",
};
