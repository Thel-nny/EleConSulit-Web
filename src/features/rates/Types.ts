/** Shapes for the reference rate table. Source: GET and POST /v1/admin/rates. */

export type Rate = {
  id: string;
  provider: string;
  /** PHP per kWh, up to 4 decimals like the backend. */
  ratePerKwh: string;
  /** "YYYY-MM-DD", Manila date. */
  effectiveFrom: string;
  /** The day before the next rate started; null for the current rate. */
  effectiveTo: string | null;
  updatedBy: string;
  createdAt: string;
};

/** The rate in force now, as the dashboard card shows it. */
export type ReferenceRate = Pick<
  Rate,
  "provider" | "ratePerKwh" | "effectiveFrom" | "updatedBy"
>;
