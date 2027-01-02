import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import type { ApiDevice } from "@/features/devices/api/AdminDevices";
import { RegisterSchema } from "@/features/devices/DeviceRules";
import { ApiError, BackendRequest } from "@/lib/api-client";
import { SESSION_COOKIE } from "@/lib/constants";

function ErrorResponse(message: string, status: number) {
  return NextResponse.json({ message }, { status });
}

/** Registers a device through the backend and returns its key, which is shown once. */
export async function POST(request: Request) {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return ErrorResponse("Your session has ended.", 401);

  const body = RegisterSchema.safeParse(await request.json().catch(() => null));
  if (!body.success)
    return ErrorResponse("Check the serial number and firmware version.", 400);

  try {
    const device = await BackendRequest<ApiDevice & { device_key: string }>(
      "/v1/admin/devices",
      {
        method: "POST",
        token,
        data: {
          serial_number: body.data.serialNumber,
          firmware_version: body.data.firmwareVersion ?? null,
        },
      }
    );
    return NextResponse.json(
      {
        id: device.id,
        serialNumber: device.serial_number,
        key: device.device_key,
      },
      { status: 201, headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    if (error instanceof ApiError) {
      if ([401, 403].includes(error.status))
        return ErrorResponse("Your session has ended.", 401);
      // 409: duplicate serial; the backend's message names it.
      if (error.status === 409) return ErrorResponse(error.message, 409);
      if (error.status === 422)
        return ErrorResponse(
          "Check the serial number and firmware version.",
          422
        );
    }
    console.error(
      "Registering a device failed:",
      error instanceof Error ? error.message : error
    );
    return ErrorResponse(
      "Can't reach the server. Please try again later.",
      502
    );
  }
}
