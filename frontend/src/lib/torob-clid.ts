export const TOROB_CLID_PARAM = "torob_clid";
export const TOROB_CLID_COOKIE = "torob_clid";
export const TOROB_CLID_HEADER = "X-Torob-Clid";
/** Torob attributes an order to a click made up to 7 days before the purchase. */
export const TOROB_CLID_MAX_AGE_SECONDS = 7 * 24 * 60 * 60;

const CLID_PATTERN = /^[A-Za-z0-9_-]{1,64}$/;

/** The click id when it is well formed (max 64 chars of letters, digits, `_`, `-`), else null. */
export function parseTorobClid(value: string | null | undefined): string | null {
  return value && CLID_PATTERN.test(value) ? value : null;
}

export function torobClidCookieOptions(secure: boolean) {
  return { httpOnly: true, sameSite: "lax" as const, secure, path: "/", maxAge: TOROB_CLID_MAX_AGE_SECONDS };
}
