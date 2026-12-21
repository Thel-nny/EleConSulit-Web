import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { ApiError, BackendRequest } from "@/lib/api-client";
import { SESSION_COOKIE } from "@/lib/constants";

export type Admin = { id: string; email: string; display_name: string };

/** Removes a bad session cookie, then goes to the login page. */
export const SESSION_EXPIRED_URL = "/api/auth/expired";

/** Confirms with the backend that the cookie belongs to an active admin; otherwise redirects. */
export const VerifyAdmin = cache(async (): Promise<Admin> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) redirect("/login");

  let me: Admin & { role: string };
  try {
    me = await BackendRequest("/v1/me", { token });
  } catch (error) {
    // 401: expired or invalid token. Anything else is a server problem for the error page.
    if (error instanceof ApiError && error.status === 401)
      redirect(SESSION_EXPIRED_URL);
    throw error;
  }

  if (me.role !== "ADMIN") redirect(SESSION_EXPIRED_URL);
  return { id: me.id, email: me.email, display_name: me.display_name };
});

/** Calls the backend as the signed-in admin. Server-side only; a refused token goes back to sign-in. */
export async function AdminRequest<T>(
  path: string,
  config: Parameters<typeof BackendRequest>[1] = {}
): Promise<T> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) redirect("/login");
  try {
    return await BackendRequest<T>(path, { ...config, token });
  } catch (error) {
    if (error instanceof ApiError && [401, 403].includes(error.status))
      redirect(SESSION_EXPIRED_URL);
    throw error;
  }
}
