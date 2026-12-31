import { NextResponse } from "next/server";
import { ApiError, BackendRequest } from "@/lib/api-client";
import {
  ClearAuthCookies,
  ErrorResponse,
  MaskEmail,
  SERVER_DOWN,
  SetPendingToken,
} from "@/lib/AuthCookies";
import { loginSchema } from "@/lib/validation";

/** Checks an admin's password, then emails the sign-in code. No session yet. */
export async function POST(request: Request) {
  const body = loginSchema.safeParse(await request.json().catch(() => null));
  if (!body.success)
    return ErrorResponse("Enter your email and password.", 400);

  try {
    const { access_token: token } = await BackendRequest<{
      access_token: string;
    }>("/v1/auth/login", { method: "POST", data: body.data });

    const me = await BackendRequest<{ role: string; email: string }>("/v1/me", {
      token,
    });
    if (me.role !== "ADMIN") {
      return ErrorResponse("This account can't use the admin site.", 403);
    }

    // 429 here means a code went out under a minute ago and is still valid.
    const alreadySent = await BackendRequest("/v1/auth/admin/send-code", {
      method: "POST",
      token,
    }).then(
      () => false,
      (error: unknown) => {
        if (error instanceof ApiError && error.status === 429) return true;
        throw error;
      }
    );
    await SetPendingToken(token);
    return NextResponse.json(
      { email: MaskEmail(me.email), alreadySent },
      { status: 202 }
    );
  } catch (error) {
    // 401: wrong email or password. 429: too many tries or a code was just sent.
    if (error instanceof ApiError && [401, 429].includes(error.status)) {
      return ErrorResponse(error.message, error.status);
    }
    console.error(
      "Admin login failed:",
      error instanceof Error ? error.message : error
    );
    return ErrorResponse(SERVER_DOWN, 502);
  }
}

/** Signs the admin out by removing the session cookies. */
export async function DELETE() {
  await ClearAuthCookies();
  return new NextResponse(null, { status: 204 });
}
