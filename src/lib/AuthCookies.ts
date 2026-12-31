import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  PENDING_COOKIE,
  PENDING_MAX_AGE,
  SESSION_COOKIE,
  SESSION_MAX_AGE,
} from "@/lib/constants";

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
} as const;

export function ErrorResponse(message: string, status: number) {
  return NextResponse.json({ message }, { status });
}

export const SIGN_IN_AGAIN = "Your sign-in expired. Enter your password again.";
export const SERVER_DOWN = "Can't reach the server. Please try again later.";

/** Password accepted, code not yet: admin pages stay closed. */
export async function SetPendingToken(token: string) {
  (await cookies()).set(PENDING_COOKIE, token, {
    ...COOKIE_OPTIONS,
    maxAge: PENDING_MAX_AGE,
  });
}

export async function GetPendingToken() {
  return (await cookies()).get(PENDING_COOKIE)?.value;
}

/** Code accepted: the full session replaces the pending one. */
export async function SetSessionToken(token: string) {
  const store = await cookies();
  store.delete(PENDING_COOKIE);
  store.set(SESSION_COOKIE, token, {
    ...COOKIE_OPTIONS,
    maxAge: SESSION_MAX_AGE,
  });
}

export async function ClearAuthCookies() {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
  store.delete(PENDING_COOKIE);
}

/** a@b.com -> a•••@b.com, for "We emailed a code to …". */
export function MaskEmail(email: string) {
  const [name, domain] = email.split("@");
  return `${name.slice(0, 1)}•••@${domain}`;
}
