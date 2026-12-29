import { z } from "zod";
import { FormatDateTime } from "@/lib/FormatDate";
import type { ReviewReading, ValidationRule } from "./Types";

/** What each validation rule means when it fails. */
export const RULE_LABELS: Record<ValidationRule, string> = {
  R1: "Wrong number of digits",
  R2: "Lower than the previous reading",
  R3: "Jump too large for the room's max load",
  R4: "Low OCR confidence",
};

/** R1 to R3 mean the value itself is likely wrong, so they show in red; R4 is only low confidence. */
export const CRITICAL_RULES: ValidationRule[] = ["R1", "R2", "R3"];

/** Matches the backend's ocr_confidence_threshold; below it a reading fails R4. */
export const LOW_CONFIDENCE = 60;

/** Short label for why a reading was flagged, like "R2: Lower than the previous reading". */
export function FlagLabel(reading: ReviewReading): string {
  if (reading.failedRule)
    return `${reading.failedRule}: ${RULE_LABELS[reading.failedRule]}`;
  return reading.flagReason ?? "Flagged for review";
}

/** Explains in one sentence why this reading was flagged. */
export function DescribeFlag(reading: ReviewReading): string {
  const previous =
    reading.previousValidKwh && reading.previousValidAt
      ? `${reading.previousValidKwh} kWh at ${FormatDateTime(reading.previousValidAt)}`
      : "the previous valid reading";
  const ocr = reading.ocrKwh ?? "nothing";
  switch (reading.failedRule) {
    case "R1":
      return reading.meterDigits
        ? `OCR read ${ocr}, but this meter shows ${reading.meterDigits} whole-number digits.`
        : `OCR read ${ocr}, which has the wrong number of digits for this meter.`;
    case "R2":
      return `OCR read ${ocr}, which is lower than ${previous}.`;
    case "R3":
      return `OCR read ${ocr}. The jump from ${previous} is more than the room's maximum load allows.`;
    case "R4":
      return reading.confidence === null
        ? "OCR confidence was below the review threshold."
        : `OCR confidence was ${reading.confidence}%, below the review threshold.`;
    default:
      return reading.flagReason ?? "This reading failed a validation check.";
  }
}

/** Builds the form rules; approving needs an OCR value to approve. */
export function MakeReviewSchema(canApprove: boolean) {
  return z
    .object({
      decision: z.enum(["APPROVE", "CORRECT", "REJECT"], {
        error: "Choose approve, correct or reject.",
      }),
      correctedKwh: z.string().trim(),
      // Matches the audit log's 255-character reason column.
      reason: z
        .string()
        .trim()
        .min(1, "Enter a reason for this decision.")
        .max(255, "Keep the reason under 255 characters."),
    })
    .superRefine((values, ctx) => {
      if (values.decision === "APPROVE" && !canApprove)
        ctx.addIssue({
          code: "custom",
          path: ["decision"],
          message: "There is no OCR value to approve. Correct or reject it.",
        });
      if (
        values.decision === "CORRECT" &&
        !/^\d{1,9}(\.\d{1,3})?$/.test(values.correctedKwh)
      )
        ctx.addIssue({
          code: "custom",
          path: ["correctedKwh"],
          message: "Enter the kWh shown on the meter, up to 3 decimals.",
        });
    });
}

export type ReviewFormValues = z.input<ReturnType<typeof MakeReviewSchema>>;
export type ReviewFormOutput = z.output<ReturnType<typeof MakeReviewSchema>>;
