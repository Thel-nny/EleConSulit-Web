import { z } from "zod";
import { FormatDate } from "@/lib/FormatDate";

/** The utility that serves Iloilo City. */
export const DEFAULT_PROVIDER = "MORE Power";

export const MAX_REASON = 255;

/** The day after a "YYYY-MM-DD" date. */
export function NextDay(date: string): string {
  const next = new Date(`${date}T00:00:00Z`);
  next.setUTCDate(next.getUTCDate() + 1);
  return next.toISOString().slice(0, 10);
}

/** The earliest start a new rate can have: the day after the provider's current rate started. */
export function EarliestStart(
  currentStarts: Record<string, string>,
  provider: string
): string | null {
  const current = currentStarts[provider.trim()];
  return current ? NextDay(current) : null;
}

/** The checks the backend also makes, so the web route can reuse them. */
export const RateSchema = z.object({
  provider: z
    .string()
    .trim()
    .min(1, "Enter the utility provider.")
    .max(80, "Use 80 characters or fewer."),
  ratePerKwh: z
    .string()
    .trim()
    .regex(
      /^\d{1,8}(\.\d{1,4})?$/,
      "Enter a rate like 13.1764, up to 4 decimals."
    )
    .refine((value) => Number(value) > 0, "The rate must be more than zero."),
  effectiveFrom: z.iso.date("Pick the date the rate starts."),
  reason: z
    .string()
    .trim()
    .max(MAX_REASON, `Use ${MAX_REASON} characters or fewer.`),
});

/** The form's rules: the backend's, plus the start date has to come after the provider's current rate. */
export function MakeRateFormSchema(currentStarts: Record<string, string>) {
  return RateSchema.superRefine((values, ctx) => {
    const earliest = EarliestStart(currentStarts, values.provider);
    if (earliest && values.effectiveFrom < earliest)
      ctx.addIssue({
        code: "custom",
        path: ["effectiveFrom"],
        message: `A new ${values.provider} rate must start on or after ${FormatDate(earliest)}.`,
      });
  });
}

export type RateFormValues = z.input<typeof RateSchema>;
export type RateFormOutput = z.output<typeof RateSchema>;
