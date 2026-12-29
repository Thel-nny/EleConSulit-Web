import Link from "next/link";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { TableFilters } from "@/components/table/TableFilters";
import { TablePagination } from "@/components/table/TablePagination";
import { FormatDateTime } from "@/lib/FormatDate";
import { GetParam, Paginate, type SearchParams } from "@/lib/Paginate";
import { RULE_LABELS } from "../ReviewRules";
import type { ReviewReading, ValidationRule } from "../Types";
import { ConfidenceText, RuleBadge } from "./ReadingCells";

const BASE_PATH = "/readings";

/** The Reading review page: every flagged reading, oldest first, filtered by property and rule. */
export function ReadingQueue({
  readings,
  params,
}: {
  readings: ReviewReading[];
  params: SearchParams;
}) {
  const property = GetParam(params, "property");
  const rule = GetParam(params, "rule");
  const filtered = readings
    .filter((r) => !property || r.propertyName === property)
    .filter((r) => !rule || r.failedRule === rule)
    .sort((a, b) => a.capturedAt.localeCompare(b.capturedAt));
  const result = Paginate(filtered, GetParam(params, "page"));
  const properties = [...new Set(readings.map((r) => r.propertyName))].sort();

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Reading review
        </h1>
        <p className="text-sm text-slate-500">
          Flagged readings are left out of usage and bills until you approve,
          correct or reject them.
        </p>
      </header>

      <Card className="gap-5 bg-white">
        <CardHeader>
          <CardTitle className="text-base font-semibold">
            Waiting for review ({readings.length})
          </CardTitle>
          <CardDescription>Oldest first.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 px-0">
          <div className="px-4">
            <TableFilters
              basePath={BASE_PATH}
              filters={[
                {
                  name: "property",
                  label: "Property",
                  value: property,
                  options: properties.map((p) => ({ value: p, label: p })),
                },
                {
                  name: "rule",
                  label: "Failed rule",
                  value: rule,
                  options: (Object.keys(RULE_LABELS) as ValidationRule[]).map(
                    (code) => ({
                      value: code,
                      label: `${code}: ${RULE_LABELS[code]}`,
                    })
                  ),
                },
              ]}
            />
          </div>

          {result.total === 0 ? (
            <p className="py-4 text-center text-base text-slate-500">
              {readings.length === 0
                ? "No readings to review."
                : "No readings match these filters."}
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-base">
                <thead>
                  <tr className="border-y border-slate-100 bg-slate-50/60 text-left text-sm whitespace-nowrap text-slate-500">
                    <th className="px-4 py-2.5 font-medium">Location</th>
                    <th className="px-4 py-2.5 font-medium">Captured</th>
                    <th className="px-4 py-2.5 font-medium">Failed rule</th>
                    <th className="px-4 py-2.5 text-right font-medium">
                      OCR read
                      <span className="block text-xs font-normal text-amber-700">
                        unconfirmed
                      </span>
                    </th>
                    <th className="px-4 py-2.5 text-right font-medium">
                      Previous valid
                    </th>
                    <th className="px-4 py-2.5 text-right font-medium">
                      Confidence
                    </th>
                    <th className="px-4 py-2.5" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {result.rows.map((reading) => (
                    <tr key={reading.id}>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <p className="font-medium text-slate-900">
                          {reading.propertyName} · {reading.roomName}
                        </p>
                        <p className="mt-0.5 text-sm text-slate-500">
                          {reading.deviceSerial ?? "No device"}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap text-slate-700">
                        {FormatDateTime(reading.capturedAt)}
                      </td>
                      <td className="px-4 py-3.5">
                        <RuleBadge reading={reading} />
                      </td>
                      <td className="px-4 py-3.5 text-right font-semibold text-slate-900 tabular-nums">
                        {reading.ocrKwh ?? "—"}
                      </td>
                      <td className="px-4 py-3.5 text-right text-slate-700 tabular-nums">
                        {reading.previousValidKwh ?? "—"}
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <ConfidenceText confidence={reading.confidence} />
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <Link
                          href={`/readings/${reading.id}`}
                          className="rounded-lg bg-teal-700 px-3 py-1.5 text-sm font-medium text-white hover:bg-teal-800"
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

          <div className="px-4">
            <TablePagination
              basePath={BASE_PATH}
              params={{ property, rule }}
              result={result}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
