"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CircleCheck, CircleX } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { FieldError } from "@/components/ui/field";
import { cn } from "@/lib/utils";
import { SubmitReview } from "../api/SubmitReview";
import {
  GetReviewOutcome,
  MakeReviewSchema,
  type ReviewFormOutput,
  type ReviewFormValues,
  type ReviewOutcome,
} from "../ReviewRules";
import type { ReviewDecision, ReviewReading } from "../Types";

const OPTIONS: { value: ReviewDecision; label: string; hint: string }[] = [
  { value: "APPROVE", label: "Approve", hint: "The OCR value is right" },
  { value: "CORRECT", label: "Correct", hint: "Enter the value on the meter" },
  { value: "REJECT", label: "Reject", hint: "Leave this reading out" },
];

/** What saving each decision will do, shown before the admin saves. */
const EFFECTS: Record<ReviewDecision, string> = {
  APPROVE:
    "The reading becomes Verified. Usage, the forecast and unsent draft bills are recalculated.",
  CORRECT:
    "The corrected value becomes Verified. The OCR value is kept in the audit record. Usage, the forecast and unsent draft bills are recalculated.",
  REJECT:
    "The reading is left out and the previous valid reading stays the baseline.",
};

const MAX_REASON = 255;

/** Approve, correct or reject a flagged reading. A reason is always required. */
export function ReviewDecisionForm({ reading }: { reading: ReviewReading }) {
  const canApprove = reading.ocrKwh !== null;
  const schema = useMemo(() => MakeReviewSchema(canApprove), [canApprove]);
  const form = useForm<ReviewFormValues, unknown, ReviewFormOutput>({
    resolver: zodResolver(schema),
    defaultValues: { decision: undefined, correctedKwh: "", reason: "" },
  });
  const [outcome, setOutcome] = useState<ReviewOutcome | null>(null);
  const decision = useWatch({ control: form.control, name: "decision" });
  const reason = useWatch({ control: form.control, name: "reason" }) ?? "";
  const { errors, isSubmitting } = form.formState;

  async function OnSubmit(values: ReviewFormOutput) {
    try {
      await SubmitReview(reading.id, values);
      setOutcome(GetReviewOutcome(reading, values));
    } catch {
      toast.error("Couldn't save the decision. Please try again.");
    }
  }

  if (outcome) {
    const rejected = outcome.status === "REJECTED";
    const Icon = rejected ? CircleX : CircleCheck;
    return (
      <Card className="bg-white">
        <CardContent className="space-y-3 py-2">
          <div className="flex items-center gap-3">
            <Icon
              className={cn(
                "size-6",
                rejected ? "text-red-600" : "text-teal-700"
              )}
            />
            <p className="font-semibold text-slate-900">
              {rejected
                ? `Rejected. The baseline stays at ${outcome.kwh} kWh.`
                : `Verified at ${outcome.kwh} kWh.`}
            </p>
          </div>
          <p className="text-sm text-slate-600">
            The original OCR value ({reading.ocrKwh ?? "none"}), your decision
            and your reason go into the audit record, which can&apos;t be
            edited. Sent and paid bills are not changed.
          </p>
          <p className="text-xs text-amber-700">
            Sample data: this decision isn&apos;t saved to the backend yet.
          </p>
          <Link
            href="/readings"
            className="inline-block text-sm font-medium text-teal-700 hover:underline"
          >
            Back to the review list
          </Link>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-white">
      <CardHeader>
        <CardTitle className="font-semibold">Your decision</CardTitle>
        <CardDescription>
          Every decision needs a reason. It goes into the audit record.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form
          onSubmit={form.handleSubmit(OnSubmit)}
          noValidate
          className="space-y-5"
        >
          <fieldset>
            <legend className="mb-2 text-sm font-medium text-slate-900">
              Decision
            </legend>
            <div className="grid gap-2 sm:grid-cols-3">
              {OPTIONS.map((option) => {
                const disabled = option.value === "APPROVE" && !canApprove;
                return (
                  <label
                    key={option.value}
                    className={cn(
                      "cursor-pointer rounded-lg p-3 ring-1 ring-slate-200 transition has-checked:bg-teal-50 has-checked:ring-2 has-checked:ring-teal-600",
                      disabled && "cursor-not-allowed opacity-50"
                    )}
                  >
                    <input
                      type="radio"
                      value={option.value}
                      disabled={disabled || isSubmitting}
                      className="sr-only"
                      {...form.register("decision")}
                    />
                    <span className="block text-sm font-semibold text-slate-900">
                      {option.label}
                    </span>
                    <span className="block text-xs text-slate-500">
                      {disabled ? "No OCR value to approve" : option.hint}
                    </span>
                  </label>
                );
              })}
            </div>
            <FieldError className="mt-2" errors={[errors.decision]} />
          </fieldset>

          {decision === "CORRECT" ? (
            <div className="space-y-1.5">
              <label
                htmlFor="correctedKwh"
                className="block text-sm font-medium text-slate-900"
              >
                Value on the meter (kWh)
              </label>
              <input
                id="correctedKwh"
                inputMode="decimal"
                autoComplete="off"
                placeholder={reading.previousValidKwh}
                disabled={isSubmitting}
                aria-invalid={errors.correctedKwh ? true : undefined}
                className="h-9 w-48 rounded-lg border border-input px-2.5 text-sm tabular-nums outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive"
                {...form.register("correctedKwh")}
              />
              <FieldError errors={[errors.correctedKwh]} />
            </div>
          ) : null}

          <div className="space-y-1.5">
            <label
              htmlFor="reason"
              className="block text-sm font-medium text-slate-900"
            >
              Reason
            </label>
            <textarea
              id="reason"
              rows={3}
              maxLength={MAX_REASON}
              placeholder="For example: the third digit was between positions; the meter shows 1204.0."
              disabled={isSubmitting}
              aria-invalid={errors.reason ? true : undefined}
              className="w-full rounded-lg border border-input px-2.5 py-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive"
              {...form.register("reason")}
            />
            <div className="flex justify-between gap-4">
              <FieldError errors={[errors.reason]} />
              <span className="ml-auto text-xs text-slate-400 tabular-nums">
                {reason.length} / {MAX_REASON}
              </span>
            </div>
          </div>

          {decision ? (
            <p className="rounded-lg bg-slate-50 p-3 text-sm text-slate-600">
              {EFFECTS[decision]}
            </p>
          ) : null}

          <Button
            type="submit"
            disabled={isSubmitting}
            className="bg-teal-700 hover:bg-teal-800"
          >
            {isSubmitting ? "Saving..." : "Save decision"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
