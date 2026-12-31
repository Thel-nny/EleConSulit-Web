import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { SESSION_COOKIE } from "@/lib/constants";

const NO_STORE = { "Cache-Control": "private, no-store" };

function ErrorResponse(message: string, status: number) {
  return NextResponse.json({ message }, { status, headers: NO_STORE });
}

/** Passes a reading's cropped meter image through from the backend, using the admin's session. */
export async function GET(
  _request: Request,
  ctx: RouteContext<"/api/admin/readings/[id]/image">
) {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return ErrorResponse("Your session has ended.", 401);

  const baseURL = process.env.BACKEND_API_URL;
  if (!baseURL)
    throw new Error("BACKEND_API_URL is not set. See .env.example.");
  const { id } = await ctx.params;

  try {
    const response = await fetch(
      `${baseURL}/v1/admin/readings/${encodeURIComponent(id)}/image`,
      {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
        signal: AbortSignal.timeout(15_000),
      }
    );
    if ([401, 403].includes(response.status))
      return ErrorResponse("Your session has ended.", 401);
    if (response.status === 404)
      return ErrorResponse("This reading has no image.", 404);
    if (!response.ok) throw new Error(`Backend returned ${response.status}`);

    return new Response(response.body, {
      headers: {
        ...NO_STORE,
        "Content-Type":
          response.headers.get("Content-Type") ?? "application/octet-stream",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    console.error(
      "Loading a meter image failed:",
      error instanceof Error ? error.message : error
    );
    return ErrorResponse(
      "Can't reach the server. Please try again later.",
      502
    );
  }
}
