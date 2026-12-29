import type { MaintenanceAction, MaintenanceRecord } from "./Types";

/** Sample rows so the draft page shows its layout. Delete this file once the backend serves real records. */
const SAMPLES: [
  string,
  string | null,
  MaintenanceAction,
  string,
  string | null,
][] = [
  [
    "SAMPLE-01",
    "Sample Dorm · Room 1",
    "REPOSITIONED",
    "Camera had slipped; realigned to the meter window.",
    "Alignment drift",
  ],
  [
    "SAMPLE-02",
    "Sample Dorm · Room 2",
    "CLEANED_LENS",
    "Dust on the lens made readings blurry.",
    "Low OCR confidence",
  ],
  [
    "SAMPLE-03",
    "Sample Dorm · Room 3",
    "REPLACED_POWER",
    "Power adapter failed; swapped for a new one.",
    "Device offline",
  ],
  [
    "SAMPLE-01",
    "Sample Dorm · Room 1",
    "INSPECTED",
    "Monthly check. No issues.",
    null,
  ],
  [
    "SAMPLE-04",
    null,
    "UPDATED_FIRMWARE",
    "Updated to 1.0.3 before pairing.",
    null,
  ],
  [
    "SAMPLE-04",
    "Sample Dorm · Room 4",
    "RE_PAIRED",
    "Paired with Room 4 after the tenant moved.",
    null,
  ],
  [
    "SAMPLE-02",
    "Sample Dorm · Room 2",
    "INSPECTED",
    "Monthly check. No issues.",
    null,
  ],
  [
    "SAMPLE-05",
    "Sample Apartments · Unit A",
    "REPLACED_DEVICE",
    "Board overheated; replaced and old key revoked.",
    "Board too hot",
  ],
  [
    "SAMPLE-03",
    "Sample Dorm · Room 3",
    "REPOSITIONED",
    "Moved away from the window's direct sunlight.",
    "Board too hot",
  ],
  [
    "SAMPLE-05",
    "Sample Apartments · Unit A",
    "INSPECTED",
    "Checked after replacement. Uploading normally.",
    null,
  ],
  [
    "SAMPLE-06",
    "Sample Apartments · Unit B",
    "CLEANED_LENS",
    "Condensation on the lens cover.",
    null,
  ],
  [
    "SAMPLE-06",
    "Sample Apartments · Unit B",
    "OTHER",
    "Tenant reported the cover was loose; tightened.",
    "Possible tamper",
  ],
];

const DAY = 24 * 60 * 60 * 1000;

export function GetDraftRecords(now: string): MaintenanceRecord[] {
  return SAMPLES.map(
    ([deviceSerial, location, action, notes, resolvedAlert], i) => ({
      id: `sample-${i + 1}`,
      deviceSerial,
      location,
      action,
      notes,
      doneAt: new Date(
        new Date(now).getTime() - (i * 2 + 1) * DAY
      ).toISOString(),
      recordedBy: "admin@example.com",
      resolvedAlert,
    })
  );
}
