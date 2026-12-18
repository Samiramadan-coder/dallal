import "server-only";

import { cookies } from "next/headers";

import {
  AUTH_COOKIE_NAME,
  SESSION_COOKIES,
  sessionCookies,
} from "./auth-cookie";
import type { SessionTokens } from "./auth-cookie";

export async function getAuthToken(): Promise<string | undefined> {
  return (await cookies()).get(AUTH_COOKIE_NAME)?.value || undefined;
}

// Stores the access token and, when given, the refresh token.
// Only works in Server Actions and Route Handlers
export async function setSession(tokens: SessionTokens): Promise<void> {
  const store = await cookies();
  for (const [name, value, options] of sessionCookies(tokens)) {
    store.set(name, value, options);
  }
}

// Only works in Server Actions and Route Handlers; throws while rendering
export async function clearSession(): Promise<void> {
  const store = await cookies();
  for (const name of SESSION_COOKIES) store.delete(name);
}
