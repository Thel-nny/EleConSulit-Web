import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { ApiError, BackendRequest } from "@/lib/api-client";
import { SESSION_COOKIE, SESSION_MAX_AGE } from "@/lib/constants";
import { loginSchema } from "@/lib/validation";

function ErrorResponse(message: string, status: number) {
  return NextResponse.json({ message }, { status });
}

/** Logs an admin in and stores the backend token in an httpOnly cookie. */
export async function POST(request: Request) {
  const body = loginSchema.safeParse(await request.json().catch(() => null));
  if (!body.success)
    return ErrorResponse("Enter your email and password.", 400);

  try {
    const { access_token: token } = await BackendRequest<{
      access_token: string;
    }>("/v1/auth/login", { method: "POST", data: body.data });

    const me = await BackendRequest<{ role: string }>("/v1/me", { token });
    if (me.role !== "ADMIN") {
      return ErrorResponse("This account can't use the admin site.", 403);
    }

    (await cookies()).set(SESSION_COOKIE, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: SESSION_MAX_AGE,
    });
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    // 401: wrong email or password. 429: too many tries.
    if (error instanceof ApiError && [401, 429].includes(error.status)) {
      return ErrorResponse(error.message, error.status);
    }
    console.error(
      "Admin login failed:",
      error instanceof Error ? error.message : error
    );
    return ErrorResponse(
      "Can't reach the server. Please try again later.",
      502
    );
  }
}

/** Signs the admin out by removing the session cookie. */
export async function DELETE() {
  (await cookies()).delete(SESSION_COOKIE);
  return new NextResponse(null, { status: 204 });
}
