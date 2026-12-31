import { NextResponse } from "next/server";
import { ClearAuthCookies } from "@/lib/AuthCookies";

/** Clears an expired or invalid session, then sends the visitor to the login page. */
export async function GET(request: Request) {
  await ClearAuthCookies();
  return NextResponse.redirect(new URL("/login", request.url));
}
