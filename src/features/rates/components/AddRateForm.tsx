"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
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
import { FormatDate, TodayInManila } from "@/lib/FormatDate";
import { cn } from "@/lib/utils";
import { AddRate } from "../api/AddRate";
import {
  DEFAULT_PROVIDER,
  EarliestStart,
  MakeRateFormSchema,
  MAX_REASON,
  type RateFormOutput,
  type RateFormValues,
} from "../RateRules";

const INPUT =
  "h-9 w-full rounded-lg border border-input bg-white px-2.5 text-sm text-slate-900 outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive";

function DefaultValues(currentStarts: Record<string, string>): RateFormValues {
  const today = TodayInManila();
  const earliest = EarliestStart(currentStarts, DEFAULT_PROVIDER);
  return {
    provider: DEFAULT_PROVIDER,
    ratePerKwh: "",
    effectiveFrom: earliest && earliest > today ? earliest : today,
    reason: "",
  };
}

/** Adds a reference rate. The backend ends the provider's current rate the day before the new one starts. */
export function AddRateForm({
  currentStarts,
  className,
}: {
  /** Start date of each provider's current rate, "YYYY-MM-DD". */
  currentStarts: Record<string, string>;
  className?: string;
}) {
  const router = useRouter();
  const schema = useMemo(
    () => MakeRateFormSchema(currentStarts),
    [currentStarts]
  );
  const form = useForm<RateFormValues, unknown, RateFormOutput>({
    resolver: zodResolver(schema),
    defaultValues: DefaultValues(currentStarts),
  });
  const provider = useWatch({ control: form.control, name: "provider" }) ?? "";
  const reason = useWatch({ control: form.control, name: "reason" }) ?? "";
  const earliest = EarliestStart(currentStarts, provider);
  const { errors, isSubmitting } = form.formState;

  async function OnSubmit(values: RateFormOutput) {
    try {
      const rate = await AddRate(values);
      toast.success(
        `Rate added: ₱${rate.ratePerKwh} / kWh from ${FormatDate(rate.effectiveFrom)}.`
      );
      form.reset(
        DefaultValues({ ...currentStarts, [rate.provider]: rate.effectiveFrom })
      );
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Couldn't add the rate. Please try again."
      );
    }
  }

  return (
    <Card className={cn("gap-5 bg-white", className)}>
      <CardHeader>
        <CardTitle className="text-base font-semibold">Add a rate</CardTitle>
        <CardDescription>
          Use the rate from the provider&apos;s latest published rate schedule.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form
          onSubmit={form.handleSubmit(OnSubmit)}
          noValidate
          className="space-y-4"
        >
          <div className="space-y-1.5">
            <label
              htmlFor="provider"
              className="block text-sm font-medium text-slate-900"
            >
              Utility provider
            </label>
            <input
              id="provider"
              autoComplete="off"
              disabled={isSubmitting}
              aria-invalid={errors.provider ? true : undefined}
              className={INPUT}
              {...form.register("provider")}
            />
            <FieldError errors={[errors.provider]} />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label
                htmlFor="ratePerKwh"
                className="block text-sm font-medium text-slate-900"
              >
                Rate (₱ per kWh)
              </label>
              <input
                id="ratePerKwh"
                inputMode="decimal"
                autoComplete="off"
                placeholder="13.1764"
                disabled={isSubmitting}
                aria-invalid={errors.ratePerKwh ? true : undefined}
                className={cn(INPUT, "tabular-nums")}
                {...form.register("ratePerKwh")}
              />
              <FieldError errors={[errors.ratePerKwh]} />
            </div>
            <div className="space-y-1.5">
              <label
                htmlFor="effectiveFrom"
                className="block text-sm font-medium text-slate-900"
              >
                Starts on
              </label>
              <input
                id="effectiveFrom"
                type="date"
                min={earliest ?? undefined}
                disabled={isSubmitting}
                aria-invalid={errors.effectiveFrom ? true : undefined}
                className={INPUT}
                {...form.register("effectiveFrom")}
              />
              <FieldError errors={[errors.effectiveFrom]} />
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="rateReason"
              className="block text-sm font-medium text-slate-900"
            >
              Reason{" "}
              <span className="font-normal text-slate-500">(optional)</span>
            </label>
            <textarea
              id="rateReason"
              rows={2}
              maxLength={MAX_REASON}
              placeholder="For example: MORE Power January 2027 rate advisory."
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

          <p className="rounded-lg bg-slate-50 p-3 text-sm text-slate-600">
            {earliest
              ? `The current ${provider.trim()} rate ends the day before this one starts. It must start on or after ${FormatDate(earliest)}.`
              : "This will be the first rate for this provider."}{" "}
            Past rates are kept and can&apos;t be edited. Bills already sent
            don&apos;t change.
          </p>

          <Button
            type="submit"
            disabled={isSubmitting}
            className="bg-teal-700 hover:bg-teal-800"
          >
            {isSubmitting ? "Adding..." : "Add rate"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
