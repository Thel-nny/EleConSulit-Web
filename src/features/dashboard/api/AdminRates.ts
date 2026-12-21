import { AdminRequest } from "@/lib/AdminSession";
import type { ReferenceRate } from "../Types";

/** A rate as GET /v1/admin/rates returns it. */
type ApiRate = {
  id: string;
  provider: string;
  rate_per_kwh: string;
  effective_from: string;
  effective_to: string | null;
  updated_by_email: string;
  created_at: string;
};

/** The rate that applies now: the newest one with no end date. Null if none is set. */
export async function GetCurrentRate(): Promise<ReferenceRate | null> {
  const rates = await AdminRequest<ApiRate[]>("/v1/admin/rates");
  const current = rates
    .filter((rate) => rate.effective_to === null)
    .sort((a, b) => b.effective_from.localeCompare(a.effective_from))[0];
  if (!current) return null;
  return {
    provider: current.provider,
    ratePerKwh: current.rate_per_kwh,
    effectiveFrom: current.effective_from,
    updatedBy: current.updated_by_email,
  };
}
