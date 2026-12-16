import type { HistoryEntry, ReviewReading } from "../Types";

// Sample data until the backend has admin endpoints. Not real readings.

type Base = Omit<ReviewReading, "history" | "previousValidAt">;

/** Five valid readings every 30 minutes before the flagged one, then the flagged one. */
function WithHistory(reading: Base): ReviewReading {
  const captured = new Date(reading.capturedAt).getTime();
  const previous: HistoryEntry[] = [1, 2, 3, 4, 5].map((step) => ({
    id: `${reading.id}-h${step}`,
    capturedAt: new Date(captured - step * 30 * 60_000).toISOString(),
    kwh: (Number(reading.previousValidKwh) - (step - 1) * 0.3).toFixed(1),
    status: "VALID",
    source: "DEVICE",
  }));
  return {
    ...reading,
    previousValidAt: previous[0].capturedAt,
    history: [
      {
        id: reading.id,
        capturedAt: reading.capturedAt,
        kwh: reading.ocrKwh,
        status: "FLAGGED",
        source: "DEVICE",
      },
      ...previous,
    ],
  };
}

export const MOCK_REVIEW_READINGS: ReviewReading[] = [
  WithHistory({
    id: "r1",
    propertyName: "Demo Boarding House",
    roomName: "Room 3",
    deviceSerial: "ESP-0003",
    capturedAt: "2026-12-15T13:30:00+08:00",
    ocrKwh: "1023.4",
    confidence: 88,
    failedRule: "R2",
    meterDigits: 4,
    previousValidKwh: "1203.1",
  }),
  WithHistory({
    id: "r2",
    propertyName: "La Paz Dormitory",
    roomName: "Room 102",
    deviceSerial: "ESP-0007",
    capturedAt: "2026-12-15T12:00:00+08:00",
    ocrKwh: "4821.9",
    confidence: 91,
    failedRule: "R3",
    meterDigits: 3,
    previousValidKwh: "482.6",
  }),
  WithHistory({
    id: "r3",
    propertyName: "Jaro Residences",
    roomName: "Unit B",
    deviceSerial: "ESP-0005",
    capturedAt: "2026-12-15T08:00:00+08:00",
    ocrKwh: "77.2",
    confidence: 64,
    failedRule: "R1",
    meterDigits: 3,
    previousValidKwh: "772.0",
  }),
  WithHistory({
    id: "r4",
    propertyName: "Demo Boarding House",
    roomName: "Room 1",
    deviceSerial: "ESP-0001",
    capturedAt: "2026-12-15T11:30:00+08:00",
    ocrKwh: null,
    confidence: 41,
    failedRule: "R4",
    meterDigits: 4,
    previousValidKwh: "1488.6",
  }),
];

export function GetMockReading(id: string): ReviewReading | undefined {
  return MOCK_REVIEW_READINGS.find((reading) => reading.id === id);
}
