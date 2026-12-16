import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { FormatDateTime } from "@/lib/FormatDate";
import { cn } from "@/lib/utils";
import type { HistoryEntry, ReadingSource } from "../Types";
import { ReadingStatusBadge } from "./ReadingStatusBadge";

const SOURCE_LABELS: Record<ReadingSource, string> = {
  DEVICE: "Camera",
  FALLBACK_PHOTO: "Landlord photo",
  MANUAL: "Typed in",
};

/** Recent readings of the same submeter, newest first. */
export function ReadingHistory({
  entries,
  currentId,
}: {
  entries: HistoryEntry[];
  currentId: string;
}) {
  return (
    <Card className="bg-white">
      <CardHeader>
        <CardTitle className="font-semibold">Reading history</CardTitle>
        <CardDescription>
          Recent readings from this submeter, newest first.
        </CardDescription>
      </CardHeader>
      <CardContent className="px-0">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-100 text-left text-xs text-slate-500">
              <th className="px-4 py-2 font-medium">Captured</th>
              <th className="px-4 py-2 text-right font-medium">kWh</th>
              <th className="px-4 py-2 font-medium">Status</th>
              <th className="px-4 py-2 font-medium">Source</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {entries.map((entry) => (
              <tr
                key={entry.id}
                aria-current={entry.id === currentId ? "true" : undefined}
                className={cn(entry.id === currentId && "bg-amber-50/50")}
              >
                <td className="px-4 py-2 whitespace-nowrap text-slate-700">
                  {FormatDateTime(entry.capturedAt)}
                  {entry.id === currentId ? (
                    <span className="ml-2 text-xs text-amber-700">
                      This reading
                    </span>
                  ) : null}
                </td>
                <td className="px-4 py-2 text-right text-slate-900 tabular-nums">
                  {entry.kwh ?? "—"}
                </td>
                <td className="px-4 py-2">
                  <ReadingStatusBadge status={entry.status} />
                </td>
                <td className="px-4 py-2 text-slate-500">
                  {SOURCE_LABELS[entry.source]}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </CardContent>
    </Card>
  );
}
