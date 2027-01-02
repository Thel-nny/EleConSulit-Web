import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { FormatDateTime } from "@/lib/FormatDate";
import { DescribeFlag, FlagLabel } from "../ReviewRules";
import type { ReviewReading } from "../Types";
import { MeterImage } from "./MeterImage";
import { ReadingHistory } from "./ReadingHistory";
import { ReviewDecisionForm } from "./ReviewDecisionForm";

/** One flagged reading: image, OCR value, why it was flagged, its history and the decision form. */
export function ReadingReview({ reading }: { reading: ReviewReading }) {
  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <Link
          href="/readings"
          className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-900"
        >
          <ArrowLeft className="size-4" />
          Reading review
        </Link>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          {reading.propertyName} · {reading.roomName}
        </h1>
        <p className="text-sm text-slate-500">
          {reading.deviceSerial ?? "No device"} · captured{" "}
          {FormatDateTime(reading.capturedAt)}
        </p>
      </header>

      <div className="grid gap-6 xl:grid-cols-5">
        <div className="space-y-6 xl:col-span-3">
          <Card className="bg-white">
            <CardContent className="space-y-4">
              <MeterImage readingId={reading.id} hasImage={reading.hasImage} />
              <dl className="grid grid-cols-3 gap-4 text-sm">
                <div>
                  <dt className="text-slate-500">OCR read</dt>
                  <dd className="text-xl font-bold text-slate-900 tabular-nums">
                    {reading.ocrKwh ?? "—"}
                  </dd>
                  <dd className="text-xs font-medium text-amber-700">
                    Unconfirmed
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500">Confidence</dt>
                  <dd className="text-xl font-bold text-slate-900 tabular-nums">
                    {reading.confidence === null
                      ? "—"
                      : `${reading.confidence}%`}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500">Previous valid</dt>
                  <dd className="text-xl font-bold text-slate-900 tabular-nums">
                    {reading.previousValidKwh ?? "—"}
                  </dd>
                  <dd className="text-xs text-slate-500">
                    {reading.previousValidAt
                      ? FormatDateTime(reading.previousValidAt)
                      : "None yet"}
                  </dd>
                </div>
              </dl>
              <div className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
                <p className="font-semibold">{FlagLabel(reading)}</p>
                <p>{DescribeFlag(reading)}</p>
              </div>
            </CardContent>
          </Card>
          <ReadingHistory entries={reading.history} currentId={reading.id} />
        </div>

        <div className="xl:col-span-2">
          <ReviewDecisionForm reading={reading} />
        </div>
      </div>
    </div>
  );
}
