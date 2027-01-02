import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { ApiError, BackendRequest } from "@/lib/api-client";
import {
  ErrorResponse,
  GetPendingToken,
  SERVER_DOWN,
  SetSessionToken,
  SIGN_IN_AGAIN,
} from "@/lib/AuthCookies";
import { PENDING_COOKIE } from "@/lib/constants";
import { codeSchema } from "@/lib/validation";

/** Checks the emailed code and starts the admin session. */
export async function POST(request: Request) {
  const body = codeSchema.safeParse(await request.json().catch(() => null));
  if (!body.success)
    return ErrorResponse("Enter the 6-digit code from the email.", 400);

  const pending = await GetPendingToken();
  if (!pending) return ErrorResponse(SIGN_IN_AGAIN, 401);

  try {
    const { access_token: token } = await BackendRequest<{
      access_token: string;
    }>("/v1/auth/admin/verify-code", {
      method: "POST",
      data: body.data,
      token: pending,
    });
    await SetSessionToken(token);
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    // 400: wrong, expired or locked code; the backend's message says which.
    if (error instanceof ApiError && error.status === 400) {
      return ErrorResponse(error.message, 400);
    }
    if (error instanceof ApiError && [401, 403].includes(error.status)) {
      (await cookies()).delete(PENDING_COOKIE);
      return ErrorResponse(SIGN_IN_AGAIN, 401);
    }
    console.error(
      "Admin code check failed:",
      error instanceof Error ? error.message : error
    );
    return ErrorResponse(SERVER_DOWN, 502);
  }
}
