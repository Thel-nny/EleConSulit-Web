import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { ReasonSchema } from "@/features/devices/DeviceRules";
import { ApiError, BackendRequest } from "@/lib/api-client";
import { SESSION_COOKIE } from "@/lib/constants";

function ErrorResponse(message: string, status: number) {
  return NextResponse.json({ message }, { status });
}

/** Closes an alert by hand, with a reason for the audit record. */
export async function POST(
  request: Request,
  ctx: RouteContext<"/api/admin/alerts/[id]/resolve">
) {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return ErrorResponse("Your session has ended.", 401);

  const body = ReasonSchema.safeParse(await request.json().catch(() => null));
  if (!body.success) return ErrorResponse("Enter a reason.", 400);

  const { id } = await ctx.params;
  try {
    await BackendRequest(`/v1/admin/alerts/${encodeURIComponent(id)}/resolve`, {
      method: "POST",
      token,
      data: { reason: body.data.reason },
    });
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof ApiError) {
      if ([401, 403].includes(error.status))
        return ErrorResponse("Your session has ended.", 401);
      // 404: unknown alert; 409: already resolved.
      if ([404, 409].includes(error.status))
        return ErrorResponse(`${error.message}.`, error.status);
    }
    console.error(
      "Resolving an alert failed:",
      error instanceof Error ? error.message : error
    );
    return ErrorResponse(
      "Can't reach the server. Please try again later.",
      502
    );
  }
}
