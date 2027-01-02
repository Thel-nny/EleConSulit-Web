/** httpOnly cookie holding the backend access token. */
export const SESSION_COOKIE = "eleconsulit_admin";

/** Matches the backend's ACCESS_TOKEN_EXPIRE_MINUTES (24 hours). */
export const SESSION_MAX_AGE = 60 * 60 * 24;

/** httpOnly cookie holding the password-only token while the admin types the emailed code. */
export const PENDING_COOKIE = "eleconsulit_admin_pending";

/** Matches the backend's sign-in code lifetime (15 minutes). */
export const PENDING_MAX_AGE = 60 * 15;
