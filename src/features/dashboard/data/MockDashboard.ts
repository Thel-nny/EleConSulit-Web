import type {
  Device,
  DeviceAlert,
  FlaggedReading,
  ReferenceRate,
} from "../Types";

// Sample data until the backend has admin endpoints. Not real readings or devices.

/** The moment the sample data describes. */
export const MOCK_AS_OF = "2026-12-15T14:30:00+08:00";

/** One capture every 30 minutes. */
export const EXPECTED_UPLOADS_PER_DAY = 48;

export const MOCK_DEVICES: Device[] = [
  {
    id: "d1",
    serialNumber: "ESP-0001",
    propertyName: "Demo Boarding House",
    roomName: "Room 1",
    status: "ONLINE",
    lastSeenAt: "2026-12-15T14:28:00+08:00",
    firmwareVersion: "1.2.0",
    uploadsToday: 29,
  },
  {
    id: "d2",
    serialNumber: "ESP-0002",
    propertyName: "Demo Boarding House",
    roomName: "Room 2",
    status: "ONLINE",
    lastSeenAt: "2026-12-15T14:27:00+08:00",
    firmwareVersion: "1.2.0",
    uploadsToday: 29,
  },
  {
    id: "d3",
    serialNumber: "ESP-0003",
    propertyName: "Demo Boarding House",
    roomName: "Room 3",
    status: "WARNING",
    lastSeenAt: "2026-12-15T14:01:00+08:00",
    firmwareVersion: "1.2.0",
    uploadsToday: 22,
    issue: "Blurry images, possible obstruction",
  },
  {
    id: "d4",
    serialNumber: "ESP-0004",
    propertyName: "Jaro Residences",
    roomName: "Unit A",
    status: "ONLINE",
    lastSeenAt: "2026-12-15T14:29:00+08:00",
    firmwareVersion: "1.1.4",
    uploadsToday: 28,
  },
  {
    id: "d5",
    serialNumber: "ESP-0005",
    propertyName: "Jaro Residences",
    roomName: "Unit B",
    status: "OFFLINE",
    lastSeenAt: "2026-12-15T08:12:00+08:00",
    firmwareVersion: "1.1.4",
    uploadsToday: 17,
    issue: "No upload for 6 hours",
  },
  {
    id: "d6",
    serialNumber: "ESP-0006",
    propertyName: "La Paz Dormitory",
    roomName: "Room 101",
    status: "ONLINE",
    lastSeenAt: "2026-12-15T14:26:00+08:00",
    firmwareVersion: "1.2.0",
    uploadsToday: 29,
  },
  {
    id: "d7",
    serialNumber: "ESP-0007",
    propertyName: "La Paz Dormitory",
    roomName: "Room 102",
    status: "WARNING",
    lastSeenAt: "2026-12-15T13:58:00+08:00",
    firmwareVersion: "1.2.0",
    uploadsToday: 24,
    issue: "Camera may have moved",
  },
  {
    id: "d8",
    serialNumber: "ESP-0008",
    propertyName: "La Paz Dormitory",
    roomName: "Room 103",
    status: "ONLINE",
    lastSeenAt: "2026-12-15T14:29:00+08:00",
    firmwareVersion: "1.2.0",
    uploadsToday: 29,
  },
];

export const MOCK_FLAGGED_READINGS: FlaggedReading[] = [
  {
    id: "r1",
    propertyName: "Demo Boarding House",
    roomName: "Room 3",
    deviceSerial: "ESP-0003",
    capturedAt: "2026-12-15T13:30:00+08:00",
    ocrKwh: "1023.4",
    previousValidKwh: "1203.1",
    confidence: 88,
    failedRule: "R2",
  },
  {
    id: "r2",
    propertyName: "La Paz Dormitory",
    roomName: "Room 102",
    deviceSerial: "ESP-0007",
    capturedAt: "2026-12-15T12:00:00+08:00",
    ocrKwh: "4821.9",
    previousValidKwh: "482.6",
    confidence: 91,
    failedRule: "R3",
  },
  {
    id: "r3",
    propertyName: "Jaro Residences",
    roomName: "Unit B",
    deviceSerial: "ESP-0005",
    capturedAt: "2026-12-15T08:00:00+08:00",
    ocrKwh: "77.2",
    previousValidKwh: "772.0",
    confidence: 64,
    failedRule: "R1",
  },
  {
    id: "r4",
    propertyName: "Demo Boarding House",
    roomName: "Room 3",
    deviceSerial: "ESP-0003",
    capturedAt: "2026-12-15T11:30:00+08:00",
    ocrKwh: null,
    previousValidKwh: "1202.8",
    confidence: 41,
    failedRule: "R4",
  },
];

export const MOCK_ALERTS: DeviceAlert[] = [
  {
    id: "a1",
    severity: "CRITICAL",
    title: "Device offline",
    deviceSerial: "ESP-0005",
    location: "Jaro Residences · Unit B",
    raisedAt: "2026-12-15T09:15:00+08:00",
  },
  {
    id: "a2",
    severity: "WARNING",
    title: "Possible camera obstruction",
    deviceSerial: "ESP-0003",
    location: "Demo Boarding House · Room 3",
    raisedAt: "2026-12-15T11:40:00+08:00",
  },
  {
    id: "a3",
    severity: "WARNING",
    title: "Possible repositioning",
    deviceSerial: "ESP-0007",
    location: "La Paz Dormitory · Room 102",
    raisedAt: "2026-12-15T12:05:00+08:00",
  },
];

export const MOCK_REFERENCE_RATE: ReferenceRate = {
  provider: "MORE Power",
  ratePerKwh: "14.2537",
  effectiveFrom: "2026-12-01",
  updatedBy: "System Admin",
};
