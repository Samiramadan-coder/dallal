// Used by the proxy, so it must stay free of `server-only` and
// request-time APIs (it can't use ./client)

import { readSessionTokens } from "./auth-cookie";
import type { SessionTokens } from "./auth-cookie";

const TIMEOUT = 10_000;

// How long a finished refresh is remembered. Requests that left the browser
// before it got the new cookies still carry the old refresh token
const REMEMBER_FOR = 30_000;

export type RefreshResult =
  // A new access + refresh pair
  | { status: "renewed"; tokens: SessionTokens }
  // Unknown, used, revoked or expired refresh token: sign in again
  | { status: "ended" }
  // Network error or 5xx: the session may still be fine, try next time
  | { status: "failed" };

// Each refresh token works once, and one presented a second time ends
// every session of that sign-in (DH-20). Parallel requests (prefetches,
// several tabs) arrive with the same one, so they share a single call
const inflight = new Map<string, Promise<RefreshResult>>();

export function refreshSession(
  refreshToken: string,
  locale: string,
): Promise<RefreshResult> {
  const pending = inflight.get(refreshToken);
  if (pending) return pending;

  const request = callRefresh(refreshToken, locale);
  inflight.set(refreshToken, request);
  request.finally(() =>
    setTimeout(() => inflight.delete(refreshToken), REMEMBER_FOR),
  );
  return request;
}

async function callRefresh(
  refreshToken: string,
  locale: string,
): Promise<RefreshResult> {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "");
  if (!baseUrl) {
    console.error("[auth] NEXT_PUBLIC_API_URL is not set");
    return { status: "failed" };
  }

  let response: Response;
  try {
    response = await fetch(`${baseUrl}/v1/auth/refresh`, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Accept-Language": locale,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ refresh_token: refreshToken }),
      cache: "no-store",
      signal: AbortSignal.timeout(TIMEOUT),
    });
  } catch (error) {
    console.error("[auth] refreshing the session failed", error);
    return { status: "failed" };
  }

  if (response.status >= 500) {
    await response.body?.cancel().catch(() => {});
    console.error(`[auth] refreshing the session → ${response.status}`);
    return { status: "failed" };
  }

  // 401 { session_ended: true }, or a 4xx for a malformed token
  if (!response.ok) {
    await response.body?.cancel().catch(() => {});
    return { status: "ended" };
  }

  try {
    const body = (await response.json()) as { data?: unknown };
    const tokens = readSessionTokens(body?.data);
    if (tokens) return { status: "renewed", tokens };
  } catch (error) {
    console.error("[auth] refresh answered with invalid JSON", error);
  }
  return { status: "failed" };
}
