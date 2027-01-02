import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  BindSchema,
  DEVICE_ACTIONS,
  ReasonSchema,
  type DeviceAction,
} from "@/features/devices/DeviceRules";
import { ApiError, BackendRequest } from "@/lib/api-client";
import { SESSION_COOKIE } from "@/lib/constants";

function ErrorResponse(message: string, status: number) {
  return NextResponse.json({ message }, { status });
}

/** Pairs, unpairs, revokes or re-keys a device through the backend. */
export async function POST(
  request: Request,
  ctx: RouteContext<"/api/admin/devices/[id]/[action]">
) {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return ErrorResponse("Your session has ended.", 401);

  const { id, action } = await ctx.params;
  if (!DEVICE_ACTIONS.includes(action as DeviceAction))
    return ErrorResponse("Unknown action.", 404);

  const json = await request.json().catch(() => null);
  let data: Record<string, string>;
  if (action === "bind") {
    const body = BindSchema.safeParse(json);
    if (!body.success) return ErrorResponse("Pick a unit.", 400);
    data = { unit_id: body.data.unitId };
  } else {
    const body = ReasonSchema.safeParse(json);
    if (!body.success) return ErrorResponse("Enter a reason.", 400);
    data = { reason: body.data.reason };
  }

  try {
    const device = await BackendRequest<{ device_key?: string }>(
      `/v1/admin/devices/${encodeURIComponent(id)}/${action}`,
      { method: "POST", token, data }
    );
    // Only a new key comes back, and only this once.
    if (action === "rekey")
      return NextResponse.json({ ok: true, key: device.device_key });
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof ApiError) {
      if ([401, 403].includes(error.status))
        return ErrorResponse("Your session has ended.", 401);
      // 404 and 409 come with a message written for the admin.
      if ([404, 409].includes(error.status))
        return ErrorResponse(`${error.message}.`, error.status);
    }
    console.error(
      "Changing a device failed:",
      error instanceof Error ? error.message : error
    );
    return ErrorResponse(
      "Can't reach the server. Please try again later.",
      502
    );
  }
}
