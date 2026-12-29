import { cn } from "@/lib/utils";
import { CRITICAL_RULES, LOW_CONFIDENCE, RULE_LABELS } from "../ReviewRules";
import type { ReviewReading } from "../Types";

/** The failed rule as a coloured code with its name: red for R1 to R3, amber for R4. */
export function RuleBadge({
  reading,
  wrap = false,
}: {
  reading: ReviewReading;
  /** Lets the rule name wrap, for narrow tables like the dashboard's. */
  wrap?: boolean;
}) {
  const rule = reading.failedRule;
  const critical = rule !== null && CRITICAL_RULES.includes(rule);
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2",
        !wrap && "whitespace-nowrap"
      )}
    >
      <span
        className={cn(
          "shrink-0 rounded-md px-1.5 py-0.5 text-xs font-semibold",
          critical ? "bg-red-50 text-red-700" : "bg-amber-50 text-amber-800"
        )}
      >
        {rule ?? "Flag"}
      </span>
      <span className="text-slate-700">
        {rule
          ? RULE_LABELS[rule]
          : (reading.flagReason ?? "Flagged for review")}
      </span>
    </span>
  );
}

/** OCR confidence, in amber when it's below the review threshold. */
export function ConfidenceText({ confidence }: { confidence: number | null }) {
  if (confidence === null) return <span className="text-slate-400">—</span>;
  return (
    <span
      className={cn(
        "tabular-nums",
        confidence < LOW_CONFIDENCE
          ? "font-semibold text-amber-700"
          : "text-slate-700"
      )}
    >
      {confidence}%
    </span>
  );
}
