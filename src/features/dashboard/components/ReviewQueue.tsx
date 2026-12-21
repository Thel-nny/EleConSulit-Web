import Link from "next/link";
import { Camera, ChevronRight } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { FormatDateTime } from "@/lib/FormatDate";
import { FlagLabel } from "@/features/readings/ReviewRules";
import type { ReviewReading } from "@/features/readings/Types";

/** Flagged readings waiting for an admin to accept, correct or reject. */
export function ReviewQueue({ readings }: { readings: ReviewReading[] }) {
  return (
    <Card className="bg-white">
      <CardHeader>
        <CardTitle className="font-semibold">
          Readings waiting for review
        </CardTitle>
        <CardDescription>
          These failed a validation rule. They are not counted in bills until
          reviewed.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {readings.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-500">
            No readings to review.
          </p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {readings.map((reading) => (
              <li key={reading.id}>
                <Link
                  href={`/readings/${reading.id}`}
                  className="-mx-2 flex items-center gap-4 rounded-lg px-2 py-3 transition hover:bg-slate-50"
                >
                  <div
                    className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-400"
                    title="Meter image"
                  >
                    <Camera className="size-5" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-slate-900">
                      {reading.propertyName} · {reading.roomName}
                    </p>
                    <p className="text-xs text-slate-500">
                      {reading.deviceSerial ?? "No device"} ·{" "}
                      {FormatDateTime(reading.capturedAt)}
                    </p>
                    <p className="mt-1 text-xs font-medium text-amber-800">
                      {FlagLabel(reading)}
                    </p>
                  </div>

                  <dl className="grid shrink-0 grid-cols-3 gap-x-5 text-right text-xs">
                    <dt className="text-slate-500">OCR read</dt>
                    <dt className="text-slate-500">Previous</dt>
                    <dt className="text-slate-500">Confidence</dt>
                    <dd className="font-semibold text-slate-900 tabular-nums">
                      {reading.ocrKwh ?? "—"}
                      <span className="block text-[10px] font-normal text-amber-700">
                        unconfirmed
                      </span>
                    </dd>
                    <dd className="text-slate-700 tabular-nums">
                      {reading.previousValidKwh ?? "—"}
                    </dd>
                    <dd className="text-slate-700 tabular-nums">
                      {reading.confidence === null
                        ? "—"
                        : `${reading.confidence}%`}
                    </dd>
                  </dl>
                  <ChevronRight className="size-4 shrink-0 text-slate-400" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
