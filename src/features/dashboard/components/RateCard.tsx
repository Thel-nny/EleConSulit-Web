import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { FormatDate } from "@/lib/FormatDate";
import type { ReferenceRate } from "../Types";

/** The admin-maintained rate used for forecasts until a landlord enters the main-meter bill. */
export function RateCard({ rate }: { rate: ReferenceRate | null }) {
  return (
    <Card className="bg-white">
      <CardHeader>
        <CardTitle className="font-semibold">Reference rate</CardTitle>
        <CardDescription>
          Used for forecasts until the landlord enters the main-meter bill.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {rate === null ? (
          <p className="py-2 text-sm text-slate-500">
            No reference rate has been set yet.
          </p>
        ) : (
          <>
            <p className="text-sm text-slate-500">{rate.provider}</p>
            <p className="text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
              ₱{rate.ratePerKwh}
              <span className="text-sm font-normal text-slate-500"> / kWh</span>
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Since {FormatDate(rate.effectiveFrom)} · set by {rate.updatedBy}
            </p>
          </>
        )}
      </CardContent>
    </Card>
  );
}
