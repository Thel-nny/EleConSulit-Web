import { notFound } from "next/navigation";
import { ApiError } from "@/lib/api-client";
import { AdminRequest } from "@/lib/AdminSession";
import { FormatKwh } from "@/lib/FormatKwh";
import type {
  HistoryEntry,
  ReadingSource,
  ReadingStatus,
  ReviewReading,
  ReviewResult,
  ValidationRule,
} from "../Types";

/** A reading as GET /v1/admin/readings returns it. */
export type ApiReading = {
  id: string;
  status: ReadingStatus;
  source: ReadingSource;
  reading_kwh: string | null;
  ocr_confidence: string | null;
  flag_reason: string | null;
  captured_at: string;
  received_at: string;
  unit_id: string;
  unit_name: string;
  property_name: string;
  device_serial: string | null;
  meter_digits: number | null;
  has_image: boolean;
  previous_valid: { reading_kwh: string; captured_at: string } | null;
};

type ApiReadingDetail = ApiReading & {
  history: {
    id: string;
    status: ReadingStatus;
    reading_kwh: string | null;
    captured_at: string;
  }[];
};

const RULE_PATTERN = /^(R[1-4])\b/;

function Kwh(value: string | null): string | null {
  return value === null ? null : FormatKwh(value);
}

/** Converts the backend's reading to the shape the pages use. */
export function ToReviewReading(
  api: ApiReading,
  history: HistoryEntry[] = []
): ReviewReading {
  return {
    id: api.id,
    status: api.status,
    source: api.source,
    propertyName: api.property_name,
    roomName: api.unit_name,
    deviceSerial: api.device_serial,
    capturedAt: api.captured_at,
    ocrKwh: Kwh(api.reading_kwh),
    confidence: api.ocr_confidence === null ? null : Number(api.ocr_confidence),
    failedRule:
      (api.flag_reason?.match(RULE_PATTERN)?.[1] as ValidationRule) ?? null,
    flagReason: api.flag_reason,
    meterDigits: api.meter_digits,
    hasImage: api.has_image,
    previousValidKwh: Kwh(api.previous_valid?.reading_kwh ?? null),
    previousValidAt: api.previous_valid?.captured_at ?? null,
    history,
  };
}

export function ToReviewResult(api: ApiReading): ReviewResult {
  return {
    status: api.status,
    kwh: Kwh(api.reading_kwh),
    previousValidKwh: Kwh(api.previous_valid?.reading_kwh ?? null),
  };
}

/** Flagged readings, oldest first. */
export async function GetFlaggedReadings(): Promise<ReviewReading[]> {
  const rows = await AdminRequest<ApiReading[]>("/v1/admin/readings", {
    params: { status: "FLAGGED" },
  });
  return rows.map((row) => ToReviewReading(row));
}

/** One reading with its history; shows the not-found page for an unknown or malformed id. */
export async function GetReading(id: string): Promise<ReviewReading> {
  try {
    const api = await AdminRequest<ApiReadingDetail>(
      `/v1/admin/readings/${encodeURIComponent(id)}`
    );
    return ToReviewReading(
      api,
      api.history.map((h) => ({
        id: h.id,
        capturedAt: h.captured_at,
        kwh: Kwh(h.reading_kwh),
        status: h.status,
      }))
    );
  } catch (error) {
    // 422: the id isn't a valid UUID.
    if (error instanceof ApiError && [404, 422].includes(error.status))
      notFound();
    throw error;
  }
}
