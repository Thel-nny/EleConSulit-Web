import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { TableFilters } from "@/components/table/TableFilters";
import { TablePagination } from "@/components/table/TablePagination";
import { FormatDate, FormatDateTime } from "@/lib/FormatDate";
import { GetParam, Paginate, type SearchParams } from "@/lib/Paginate";
import { cn } from "@/lib/utils";
import { GetRates } from "../api/AdminRates";
import { AddRateForm } from "./AddRateForm";

const BASE_PATH = "/rates";

/** The Rate table page: the current rate, every past rate, and the form to add one. */
export async function RateOverview({ params }: { params: SearchParams }) {
  const rates = await GetRates();
  const current = rates.filter((rate) => rate.effectiveTo === null);
  // With one provider, the card beside the current rate shows the one it replaced.
  const previous =
    current.length === 1
      ? rates.find(
          (rate) =>
            rate.provider === current[0].provider && rate.effectiveTo !== null
        )
      : undefined;
  const change = previous
    ? (Number(current[0].ratePerKwh) / Number(previous.ratePerKwh) - 1) * 100
    : null;
  const currentStarts = Object.fromEntries(
    current.map((rate) => [rate.provider, rate.effectiveFrom])
  );

  const provider = GetParam(params, "provider");
  const result = Paginate(
    rates.filter((rate) => !provider || rate.provider === provider),
    GetParam(params, "page")
  );
  const providers = [...new Set(rates.map((rate) => rate.provider))].sort();

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Rate table
        </h1>
        <p className="text-sm text-slate-500">
          Reference ₱/kWh rates used for forecasts until a landlord enters the
          main-meter bill. Landlords can&apos;t change these or add a markup.
        </p>
      </header>

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          <div className="grid gap-4 sm:grid-cols-2">
            {current.length === 0 ? (
              <p className="rounded-xl bg-white p-5 text-base text-slate-500 ring-1 ring-slate-900/5 sm:col-span-2">
                No reference rate has been set yet. Add the first one with the
                form.
              </p>
            ) : (
              current.map((rate) => (
                <div
                  key={rate.id}
                  className="rounded-xl bg-white p-5 ring-1 ring-slate-900/5"
                >
                  <p className="text-sm text-slate-500">
                    Current rate · {rate.provider}
                  </p>
                  <p className="mt-1 text-3xl font-bold tracking-tight text-teal-700 tabular-nums">
                    ₱{rate.ratePerKwh}
                    <span className="text-base font-normal text-slate-500">
                      {" "}
                      / kWh
                    </span>
                  </p>
                  <p className="mt-1.5 text-sm text-slate-500">
                    Since {FormatDate(rate.effectiveFrom)} · set by{" "}
                    {rate.updatedBy}
                  </p>
                </div>
              ))
            )}
            {current.length === 1 ? (
              <div className="rounded-xl bg-white p-5 ring-1 ring-slate-900/5">
                {previous && change !== null ? (
                  <>
                    <p className="text-sm text-slate-500">
                      Previous rate · {previous.provider}
                    </p>
                    <p className="mt-1 text-3xl font-bold tracking-tight text-slate-700 tabular-nums">
                      ₱{previous.ratePerKwh}
                      <span
                        className={cn(
                          "ml-2 text-base font-semibold",
                          change > 0
                            ? "text-red-700"
                            : change < 0
                              ? "text-emerald-700"
                              : "text-slate-500"
                        )}
                      >
                        {change > 0 ? "+" : ""}
                        {change.toFixed(2)}%
                      </span>
                    </p>
                    <p className="mt-1.5 text-sm text-slate-500">
                      {FormatDate(previous.effectiveFrom)} to{" "}
                      {FormatDate(
                        previous.effectiveTo ?? previous.effectiveFrom
                      )}
                    </p>
                  </>
                ) : (
                  <>
                    <p className="text-sm text-slate-500">Previous rate</p>
                    <p className="mt-1 text-3xl font-bold tracking-tight text-slate-400">
                      —
                    </p>
                    <p className="mt-1.5 text-sm text-slate-500">
                      This is the first rate on record.
                    </p>
                  </>
                )}
              </div>
            ) : null}
          </div>

          <Card className="gap-5 bg-white">
            <CardHeader>
              <CardTitle className="text-base font-semibold">
                Rate history ({rates.length})
              </CardTitle>
              <CardDescription>
                Newest first. Each rate ends the day before the next one starts.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 px-0">
              {providers.length > 1 ? (
                <div className="px-4">
                  <TableFilters
                    basePath={BASE_PATH}
                    filters={[
                      {
                        name: "provider",
                        label: "Provider",
                        value: provider,
                        options: providers.map((p) => ({ value: p, label: p })),
                      },
                    ]}
                  />
                </div>
              ) : null}

              {result.total === 0 ? (
                <p className="py-4 text-center text-base text-slate-500">
                  {rates.length === 0
                    ? "No rates yet."
                    : "No rates match this filter."}
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-base">
                    <thead>
                      <tr className="border-y border-slate-100 bg-slate-50/60 text-left text-sm whitespace-nowrap text-slate-500">
                        <th className="px-4 py-2.5 font-medium">Provider</th>
                        <th className="px-4 py-2.5 text-right font-medium">
                          ₱ / kWh
                        </th>
                        <th className="px-4 py-2.5 font-medium">From</th>
                        <th className="px-4 py-2.5 font-medium">To</th>
                        <th className="px-4 py-2.5 font-medium">Set by</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {result.rows.map((rate) => (
                        <tr key={rate.id}>
                          <td className="px-4 py-3.5 whitespace-nowrap text-slate-900">
                            {rate.provider}
                          </td>
                          <td className="px-4 py-3.5 text-right font-semibold text-slate-900 tabular-nums">
                            {rate.ratePerKwh}
                          </td>
                          <td className="px-4 py-3.5 whitespace-nowrap text-slate-700">
                            {FormatDate(rate.effectiveFrom)}
                          </td>
                          <td className="px-4 py-3.5 whitespace-nowrap">
                            {rate.effectiveTo ? (
                              <span className="text-slate-700">
                                {FormatDate(rate.effectiveTo)}
                              </span>
                            ) : (
                              <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700">
                                Current
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-3.5">
                            <p className="text-slate-700">{rate.updatedBy}</p>
                            <p className="mt-0.5 text-sm text-slate-500">
                              {FormatDateTime(rate.createdAt)}
                            </p>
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
                  params={{ provider }}
                  result={result}
                />
              </div>
            </CardContent>
          </Card>
        </div>

        <AddRateForm currentStarts={currentStarts} className="self-start" />
      </div>
    </div>
  );
}
