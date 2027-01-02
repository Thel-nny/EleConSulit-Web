import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { FormatDate } from "@/lib/FormatDate";
import { cn } from "@/lib/utils";
import type { ReferenceRate } from "@/features/rates/Types";

/** The admin-maintained rate used for forecasts until a landlord enters the main-meter bill. */
export function RateCard({
  rate,
  className,
}: {
  rate: ReferenceRate | null;
  className?: string;
}) {
  return (
    <Card className={cn("bg-white", className)}>
      <CardHeader>
        <CardTitle className="text-base font-semibold">
          Reference rate
        </CardTitle>
        <CardDescription>
          Used for forecasts until the landlord enters the main-meter bill.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {rate === null ? (
          <p className="py-2 text-base text-slate-500">
            No reference rate has been set yet.
          </p>
        ) : (
          <>
            <p className="text-base text-slate-500">{rate.provider}</p>
            <p className="text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
              ₱{rate.ratePerKwh}
              <span className="text-sm font-normal text-slate-500"> / kWh</span>
            </p>
            <p className="mt-1.5 text-sm text-slate-500">
              Since {FormatDate(rate.effectiveFrom)} · set by {rate.updatedBy}
            </p>
          </>
        )}
      </CardContent>
    </Card>
  );
}
