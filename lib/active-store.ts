import "server-only";

import { cookies } from "next/headers";

// The store the dashboard manages, for users in more than one store (their
// own and team stores). Only an id: getCurrentUser checks it against the
// stores the user can act as, and falls back to the first
export const ACTIVE_STORE_COOKIE = "active_store";
const MAX_AGE = 60 * 60 * 24 * 365;

export async function getActiveStoreId(): Promise<number | null> {
  const value = Number((await cookies()).get(ACTIVE_STORE_COOKIE)?.value);
  return Number.isInteger(value) && value > 0 ? value : null;
}

// Server Actions and Route Handlers only
export async function setActiveStoreId(storeId: number): Promise<void> {
  (await cookies()).set(ACTIVE_STORE_COOKIE, String(storeId), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE,
  });
}

// The API's store mode: requests made for a store send this, so the team
// member acts as the store (403 not_a_member if they aren't in it)
export function actingAs(storeId: number): HeadersInit {
  return { "X-Acting-As": `store:${storeId}` };
}
