import Link from "next/link";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { FormatDateTime } from "@/lib/FormatDate";
import { cn } from "@/lib/utils";
import {
  ConfidenceText,
  RuleBadge,
} from "@/features/readings/components/ReadingCells";
import type { ReviewReading } from "@/features/readings/Types";

/** How many flagged readings the dashboard shows; the rest are on the Reading review page. */
const SHOWN = 5;

/** The oldest flagged readings waiting for an admin to accept, correct or reject. */
export function ReviewQueue({
  readings,
  className,
}: {
  readings: ReviewReading[];
  className?: string;
}) {
  const oldest = [...readings]
    .sort((a, b) => a.capturedAt.localeCompare(b.capturedAt))
    .slice(0, SHOWN);
  return (
    <Card className={cn("gap-5 bg-white", className)}>
      <CardHeader>
        <CardTitle className="text-base font-semibold">
          Readings waiting for review
        </CardTitle>
        <CardDescription>
          These failed a validation rule. They are not counted in bills until
          reviewed.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col gap-4 px-0">
        {readings.length === 0 ? (
          <p className="py-4 text-center text-base text-slate-500">
            No readings to review.
          </p>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-base">
                <thead>
                  <tr className="border-y border-slate-100 bg-slate-50/60 text-left text-sm whitespace-nowrap text-slate-500">
                    <th className="px-4 py-2.5 font-medium">Location</th>
                    <th className="px-4 py-2.5 font-medium">Rule</th>
                    <th className="px-4 py-2.5 text-right font-medium">
                      OCR read
                    </th>
                    <th className="px-4 py-2.5 text-right font-medium">
                      Confidence
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {oldest.map((reading) => (
                    <tr
                      key={reading.id}
                      className="relative transition hover:bg-slate-50"
                    >
                      <td className="px-4 py-3 whitespace-nowrap">
                        {/* The link covers the whole row. */}
                        <Link
                          href={`/readings/${reading.id}`}
                          className="font-medium text-slate-900 after:absolute after:inset-0"
                        >
                          {reading.propertyName} · {reading.roomName}
                        </Link>
                        <p className="mt-0.5 text-sm text-slate-500">
                          {reading.deviceSerial ?? "No device"} ·{" "}
                          {FormatDateTime(reading.capturedAt)}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <RuleBadge reading={reading} wrap />
                      </td>
                      <td className="px-4 py-3 text-right font-semibold text-slate-900 tabular-nums">
                        {reading.ocrKwh ?? "—"}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <ConfidenceText confidence={reading.confidence} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-auto px-4 text-sm text-slate-500">
              OCR values are unconfirmed until reviewed.{" "}
              <Link
                href="/readings"
                className="font-medium text-teal-700 hover:underline"
              >
                {readings.length > SHOWN
                  ? `View all ${readings.length}`
                  : "Open reading review"}
              </Link>
            </p>
          </>
        )}
      </CardContent>
    </Card>
  );
}
