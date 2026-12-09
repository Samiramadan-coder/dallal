// Shared between the proxy and server code, so it must stay free of
// `server-only` and request-time APIs

// httpOnly cookie holding the Laravel API access token. Kept as "token"
// (the name this project already used) so existing sessions stay valid
export const AUTH_COOKIE_NAME = "token";

// httpOnly cookie holding the refresh token (DH-20). It trades for a new
// access + refresh pair once the access token's cookie has expired
export const REFRESH_COOKIE_NAME = "refresh_token";

// Set while an admin views a user's account read-only (from the admin
// dashboard): holds the user's name, for the banner. That session has no
// refresh token, so it ends with its 30-minute access token
export const VIEW_AS_COOKIE_NAME = "view_as";
export const VIEW_AS_MAX_AGE = 30 * 60;

// Every cookie that makes up a session, so sign-out clears them all
export const SESSION_COOKIES = [
  AUTH_COOKIE_NAME,
  REFRESH_COOKIE_NAME,
  VIEW_AS_COOKIE_NAME,
] as const;

// Fallback lifetimes for when the API leaves them out. The API answers
// expires_in: 3600 (access) and refresh_expires_in: 2592000 (30 days)
const ACCESS_MAX_AGE = 60 * 60;
const REFRESH_MAX_AGE = 60 * 60 * 24 * 30;

// The access cookie expires this much before the token itself, so a page
// never sends a token that dies in flight: the proxy refreshes it first
const EXPIRY_MARGIN = 60;

// `?session=expired` marks a redirect caused by a 401 from the API.
// The proxy treats it as signed out and deletes the session cookies
export const SESSION_PARAM = "session";
export const SESSION_EXPIRED = "expired";

// What the token endpoints return in `data` (login, verify, refresh, social)
export type SessionTokens = {
  token: string;
  expires_in?: number;
  refresh_token?: string;
  refresh_expires_in?: number;
};

type CookieOptions = {
  httpOnly: true;
  secure: true;
  sameSite: "lax";
  path: "/";
  maxAge: number;
};

function cookie(maxAge: number): CookieOptions {
  return { httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge };
}

function seconds(value: unknown, fallback: number): number {
  return typeof value === "number" && Number.isFinite(value) && value > 0
    ? value
    : fallback;
}

// The cookies to set for `tokens`, for both `cookies()` and a proxy
// response (their `set(name, value, options)` match)
export function sessionCookies(
  tokens: SessionTokens,
): [name: string, value: string, options: CookieOptions][] {
  const accessAge = seconds(tokens.expires_in, ACCESS_MAX_AGE);
  const list: [string, string, CookieOptions][] = [
    [
      AUTH_COOKIE_NAME,
      tokens.token,
      cookie(Math.max(accessAge - EXPIRY_MARGIN, Math.ceil(accessAge / 2))),
    ],
  ];

  if (tokens.refresh_token) {
    list.push([
      REFRESH_COOKIE_NAME,
      tokens.refresh_token,
      cookie(seconds(tokens.refresh_expires_in, REFRESH_MAX_AGE)),
    ]);
  }

  return list;
}

// The cookies of a read-only view-as session: the access token alone (no
// refresh, so it can't outlive the token) and the marker with the name
export function viewAsCookies(
  token: string,
  name: string,
): [name: string, value: string, options: CookieOptions][] {
  const [access] = sessionCookies({ token, expires_in: VIEW_AS_MAX_AGE });
  return [access, [VIEW_AS_COOKIE_NAME, name, access[2]]];
}

// Narrows an API response's `data` to the tokens, or null if it has none
export function readSessionTokens(data: unknown): SessionTokens | null {
  if (typeof data !== "object" || data === null) return null;
  const { token, expires_in, refresh_token, refresh_expires_in } =
    data as Record<string, unknown>;
  if (typeof token !== "string" || !token) return null;

  return {
    token,
    expires_in: typeof expires_in === "number" ? expires_in : undefined,
    refresh_token:
      typeof refresh_token === "string" && refresh_token
        ? refresh_token
        : undefined,
    refresh_expires_in:
      typeof refresh_expires_in === "number" ? refresh_expires_in : undefined,
  };
}
