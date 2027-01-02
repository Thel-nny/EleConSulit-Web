import { z } from "zod";
import { FormatDateTime } from "@/lib/FormatDate";
import type { ReadingStatus, ReviewReading, ValidationRule } from "./Types";

/** What each validation rule means when it fails. */
export const RULE_LABELS: Record<ValidationRule, string> = {
  R1: "Wrong number of digits",
  R2: "Lower than the previous reading",
  R3: "Jump too large for the room's max load",
  R4: "Low OCR confidence",
};

/** Explains in one sentence why this reading was flagged. */
export function DescribeFlag(reading: ReviewReading): string {
  const previous = `${reading.previousValidKwh} kWh at ${FormatDateTime(reading.previousValidAt)}`;
  switch (reading.failedRule) {
    case "R1":
      return `OCR read ${reading.ocrKwh ?? "nothing"}, but this meter shows ${reading.meterDigits} whole-number digits.`;
    case "R2":
      return `OCR read ${reading.ocrKwh}, which is lower than the previous valid reading of ${previous}.`;
    case "R3":
      return `OCR read ${reading.ocrKwh}. The jump from ${previous} is more than the room's maximum load allows.`;
    case "R4":
      return `OCR confidence was ${reading.confidence}%, below the review threshold.`;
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

export type ReviewOutcome = {
  status: Extract<ReadingStatus, "VERIFIED" | "REJECTED">;
  /** The value that now counts; for a rejection, the baseline that stays. */
  kwh: string;
};

/** What a decision does to the reading. */
export function GetReviewOutcome(
  reading: ReviewReading,
  values: ReviewFormOutput
): ReviewOutcome {
  if (values.decision === "REJECT")
    return { status: "REJECTED", kwh: reading.previousValidKwh };
  return {
    status: "VERIFIED",
    kwh:
      values.decision === "CORRECT"
        ? values.correctedKwh
        : (reading.ocrKwh ?? ""),
  };
}
