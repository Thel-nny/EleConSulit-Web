/** Shapes for reading review (CAP-35). Planned source: GET /v1/admin/readings and /v1/admin/readings/{id}. */

/** Validation rules from the reading pipeline (AD-1). */
export type ValidationRule = "R1" | "R2" | "R3" | "R4";

/** VALID passed every rule; VERIFIED was approved or corrected by an admin. */
export type ReadingStatus = "VALID" | "FLAGGED" | "VERIFIED" | "REJECTED";

export type ReadingSource = "DEVICE" | "FALLBACK_PHOTO" | "MANUAL";

export type HistoryEntry = {
  id: string;
  capturedAt: string;
  kwh: string | null;
  status: ReadingStatus;
  source: ReadingSource;
};

export type ReviewReading = {
  id: string;
  propertyName: string;
  roomName: string;
  deviceSerial: string;
  capturedAt: string;
  /** What OCR read; null when nothing could be read. Never shown as confirmed. */
  ocrKwh: string | null;
  /** OCR confidence, 0 to 100. */
  confidence: number;
  failedRule: ValidationRule;
  /** Whole-number digits the meter shows, for rule R1. */
  meterDigits: number;
  previousValidKwh: string;
  previousValidAt: string;
  /** Recent readings of the same submeter, newest first, including this one. */
  history: HistoryEntry[];
};

export type ReviewDecision = "APPROVE" | "CORRECT" | "REJECT";
