import { AdminRequest } from "@/lib/AdminSession";
import type { Rate, ReferenceRate } from "../Types";

/** A rate as GET and POST /v1/admin/rates return it. */
export type ApiRate = {
  id: string;
  provider: string;
  rate_per_kwh: string;
  effective_from: string;
  effective_to: string | null;
  updated_by_email: string;
  created_at: string;
};

export function ToRate(rate: ApiRate): Rate {
  return {
    id: rate.id,
    provider: rate.provider,
    ratePerKwh: rate.rate_per_kwh,
    effectiveFrom: rate.effective_from,
    effectiveTo: rate.effective_to,
    updatedBy: rate.updated_by_email,
    createdAt: rate.created_at,
  };
}

/** Every rate, newest start first. */
export async function GetRates(): Promise<Rate[]> {
  const rates = await AdminRequest<ApiRate[]>("/v1/admin/rates");
  return rates
    .map(ToRate)
    .sort((a, b) => b.effectiveFrom.localeCompare(a.effectiveFrom));
}

/** The rate in force now: the newest one with no end date. Null if none is set. */
export async function GetCurrentRate(): Promise<ReferenceRate | null> {
  return (await GetRates()).find((rate) => rate.effectiveTo === null) ?? null;
}
