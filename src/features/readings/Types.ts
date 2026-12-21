/** Shapes for reading review. Source: GET /v1/admin/readings and /v1/admin/readings/{id}. */

/** Validation rules from the reading pipeline (AD-1). */
export type ValidationRule = "R1" | "R2" | "R3" | "R4";

/** The backend's reading statuses. ACCEPTED covers readings that passed and ones an admin approved or corrected. */
export type ReadingStatus = "PENDING" | "ACCEPTED" | "FLAGGED" | "REJECTED";

export type ReadingSource = "DEVICE" | "FALLBACK_PHOTO" | "MANUAL";

export type HistoryEntry = {
  id: string;
  capturedAt: string;
  kwh: string | null;
  status: ReadingStatus;
};

export type ReviewReading = {
  id: string;
  status: ReadingStatus;
  source: ReadingSource;
  propertyName: string;
  roomName: string;
  deviceSerial: string | null;
  capturedAt: string;
  /** What OCR read; null when nothing could be read. Never shown as confirmed. */
  ocrKwh: string | null;
  /** OCR confidence, 0 to 100; null if OCR didn't run. */
  confidence: number | null;
  /** The rule code at the start of the backend's flag reason, if it has one. */
  failedRule: ValidationRule | null;
  flagReason: string | null;
  /** Whole-number digits the meter shows, for rule R1. */
  meterDigits: number | null;
  hasImage: boolean;
  /** The latest accepted reading before this one; null if there is none yet. */
  previousValidKwh: string | null;
  previousValidAt: string | null;
  /** Recent readings of the same submeter, newest first, including this one. Empty in the list. */
  history: HistoryEntry[];
};

export type ReviewDecision = "APPROVE" | "CORRECT" | "REJECT";

/** What the backend says after a decision is saved. */
export type ReviewResult = {
  status: ReadingStatus;
  kwh: string | null;
  previousValidKwh: string | null;
};
