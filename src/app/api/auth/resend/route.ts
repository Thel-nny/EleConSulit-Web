import { NextResponse } from "next/server";
import { ApiError, BackendRequest } from "@/lib/api-client";
import {
  ErrorResponse,
  GetPendingToken,
  SERVER_DOWN,
  SIGN_IN_AGAIN,
} from "@/lib/AuthCookies";

/** Emails a new sign-in code (the backend allows one a minute). */
export async function POST() {
  const pending = await GetPendingToken();
  if (!pending) return ErrorResponse(SIGN_IN_AGAIN, 401);

  try {
    await BackendRequest("/v1/auth/admin/send-code", {
      method: "POST",
      token: pending,
    });
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    if (error instanceof ApiError && error.status === 429) {
      return ErrorResponse(error.message, 429);
    }
    if (error instanceof ApiError && [401, 403].includes(error.status)) {
      return ErrorResponse(SIGN_IN_AGAIN, 401);
    }
    console.error(
      "Admin code resend failed:",
      error instanceof Error ? error.message : error
    );
    return ErrorResponse(SERVER_DOWN, 502);
  }
}
