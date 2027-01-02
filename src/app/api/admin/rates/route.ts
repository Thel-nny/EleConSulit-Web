import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { ToRate, type ApiRate } from "@/features/rates/api/AdminRates";
import { RateSchema } from "@/features/rates/RateRules";
import { ApiError, BackendRequest } from "@/lib/api-client";
import { SESSION_COOKIE } from "@/lib/constants";
import { FormatDate } from "@/lib/FormatDate";

function ErrorResponse(message: string, status: number) {
  return NextResponse.json({ message }, { status });
}

/** Adds a reference rate through the backend, which ends the provider's current rate the day before. */
export async function POST(request: Request) {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return ErrorResponse("Your session has ended.", 401);

  const body = RateSchema.safeParse(await request.json().catch(() => null));
  if (!body.success)
    return ErrorResponse("Check the provider, rate and start date.", 400);
  const { provider, ratePerKwh, effectiveFrom, reason } = body.data;

  try {
    const rate = await BackendRequest<ApiRate>("/v1/admin/rates", {
      method: "POST",
      token,
      data: {
        provider,
        rate_per_kwh: ratePerKwh,
        effective_from: effectiveFrom,
        reason: reason || null,
      },
    });
    return NextResponse.json(ToRate(rate), { status: 201 });
  } catch (error) {
    if (error instanceof ApiError) {
      if ([401, 403].includes(error.status))
        return ErrorResponse("Your session has ended.", 401);
      // "A new rate must start after 2026-12-01", with the date made readable.
      if (error.status === 409)
        return ErrorResponse(
          error.message.replace(/\d{4}-\d{2}-\d{2}/, (date) =>
            FormatDate(date)
          ) + ". Someone may have just added one; reload the page.",
          409
        );
      if (error.status === 422)
        return ErrorResponse("Check the provider, rate and start date.", 422);
    }
    console.error(
      "Adding a rate failed:",
      error instanceof Error ? error.message : error
    );
    return ErrorResponse(
      "Can't reach the server. Please try again later.",
      502
    );
  }
}
