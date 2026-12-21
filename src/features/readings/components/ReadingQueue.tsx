import Link from "next/link";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { FormatDateTime } from "@/lib/FormatDate";
import { FlagLabel } from "../ReviewRules";
import type { ReviewReading } from "../Types";

/** The Reading review page: every flagged reading, oldest first. */
export function ReadingQueue({ readings }: { readings: ReviewReading[] }) {
  const oldestFirst = [...readings].sort((a, b) =>
    a.capturedAt.localeCompare(b.capturedAt)
  );
  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Reading review
        </h1>
        <p className="text-sm text-slate-500">
          Flagged readings are left out of usage and bills until you approve,
          correct or reject them.
        </p>
      </header>

      <Card className="bg-white">
        <CardHeader>
          <CardTitle className="font-semibold">
            Waiting for review ({readings.length})
          </CardTitle>
          <CardDescription>Oldest first.</CardDescription>
        </CardHeader>
        <CardContent className="px-0">
          {oldestFirst.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-500">
              No readings to review.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-left text-xs text-slate-500">
                    <th className="px-4 py-2 font-medium">Location</th>
                    <th className="px-4 py-2 font-medium">Captured</th>
                    <th className="px-4 py-2 font-medium">Failed rule</th>
                    <th className="px-4 py-2 text-right font-medium">
                      OCR read
                    </th>
                    <th className="px-4 py-2 text-right font-medium">
                      Previous valid
                    </th>
                    <th className="px-4 py-2 text-right font-medium">
                      Confidence
                    </th>
                    <th className="px-4 py-2" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {oldestFirst.map((reading) => (
                    <tr key={reading.id}>
                      <td className="px-4 py-3">
                        <p className="font-medium text-slate-900">
                          {reading.propertyName} · {reading.roomName}
                        </p>
                        <p className="text-xs text-slate-500">
                          {reading.deviceSerial ?? "No device"}
                        </p>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-slate-700">
                        {FormatDateTime(reading.capturedAt)}
                      </td>
                      <td className="px-4 py-3 text-amber-800">
                        {FlagLabel(reading)}
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums">
                        <span className="font-semibold text-slate-900">
                          {reading.ocrKwh ?? "—"}
                        </span>
                        <span className="block text-[10px] text-amber-700">
                          unconfirmed
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right text-slate-700 tabular-nums">
                        {reading.previousValidKwh ?? "—"}
                      </td>
                      <td className="px-4 py-3 text-right text-slate-700 tabular-nums">
                        {reading.confidence === null
                          ? "—"
                          : `${reading.confidence}%`}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Link
                          href={`/readings/${reading.id}`}
                          className="rounded-lg bg-teal-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-teal-800"
                        >
                          Review
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
