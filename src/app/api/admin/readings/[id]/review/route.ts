import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  ToReviewResult,
  type ApiReading,
} from "@/features/readings/api/AdminReadings";
import { MakeReviewSchema } from "@/features/readings/ReviewRules";
import { ApiError, BackendRequest } from "@/lib/api-client";
import { SESSION_COOKIE } from "@/lib/constants";

function ErrorResponse(message: string, status: number) {
  return NextResponse.json({ message }, { status });
}

/** Saves an admin's decision on a flagged reading through the backend. */
export async function POST(
  request: Request,
  ctx: RouteContext<"/api/admin/readings/[id]/review">
) {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return ErrorResponse("Your session has ended.", 401);

  // The backend decides whether approve is allowed, so check the rest here.
  const body = MakeReviewSchema(true).safeParse(
    await request.json().catch(() => null)
  );
  if (!body.success)
    return ErrorResponse("Check the decision and reason.", 400);
  const { decision, reason, correctedKwh } = body.data;
  const { id } = await ctx.params;

  try {
    const result = await BackendRequest<{ reading: ApiReading }>(
      `/v1/admin/readings/${encodeURIComponent(id)}/review`,
      {
        method: "POST",
        token,
        data: {
          decision,
          reason,
          corrected_kwh: decision === "CORRECT" ? correctedKwh : null,
        },
      }
    );
    return NextResponse.json(ToReviewResult(result.reading));
  } catch (error) {
    if (error instanceof ApiError) {
      if ([401, 403].includes(error.status))
        return ErrorResponse("Your session has ended.", 401);
      if (error.status === 409)
        return ErrorResponse(
          "This reading was already reviewed. Reload the page to see it.",
          409
        );
      // 404 and 422 come with a message written for the admin.
      if ([404, 422].includes(error.status))
        return ErrorResponse(error.message, error.status);
    }
    console.error(
      "Saving a review failed:",
      error instanceof Error ? error.message : error
    );
    return ErrorResponse(
      "Can't reach the server. Please try again later.",
      502
    );
  }
}
