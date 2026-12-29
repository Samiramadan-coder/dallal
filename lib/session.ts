import "server-only";

import { cache } from "react";
import { api, redirectToSignIn } from "@/lib/api/client";
import { ForbiddenError, UnauthorizedError } from "@/lib/api/errors";
import { resolveLocale } from "@/lib/api/locale";
import { unstable_rethrow } from "next/navigation";
import { getAuthToken } from "@/lib/api/auth-token";
import { getMyStores } from "@/lib/api/my-store";
import { getActiveStoreId } from "@/lib/active-store";
import type { ActingStore, MeResponse, User } from "@/types/global";

// Owned stores, then the team stores with the user's role in each. /me has
// no role for team stores, so only team members pay for the extra call
async function storesOf(me: MeResponse): Promise<ActingStore[]> {
  const owned = me.stores.map((store) => ({ ...store, role: "owner" }));
  if (!me.team_stores?.length) return owned;

  const team = (await getMyStores())
    .filter((store) => store.role !== "owner" && !owned.some((o) => o.id === store.id))
    .map((store) => ({
      id: store.id,
      name: store.name,
      country: store.country,
      status: store.status,
      logo_url: store.logo_url,
      role: store.role,
      plan: null,
      plan_status: null,
      trial_ends_at: null,
    }));
  return [...owned, ...team];
}

// The API no longer takes this session: 401 (expired, signed out elsewhere),
// or 403 when the account was suspended or banned while signed in. Only a
// real refusal: under load the API has answered 403 with success: true,
// which must not sign anyone out
function isSessionRefused(error: unknown): boolean {
  if (error instanceof UnauthorizedError) return true;
  if (!(error instanceof ForbiddenError)) return false;
  return (error.body as { success?: unknown } | undefined)?.success === false;
}

type Session = {
  user: User | null;
  // There is a session cookie, but the API refused it
  ended: boolean;
};

// The session, for the root layout: it must not redirect (see SessionEnded).
// Everything else calls getCurrentUser. `cache` dedupes it per request, so
// /me is only hit once
export const getSession = cache(async (): Promise<Session> => {
  if (!(await getAuthToken())) return { user: null, ended: false };

  try {
    const { data } = await api.get<{ data: MeResponse }>("/v1/me", { skipAuthRedirect: true });
    const [stores, activeId] = await Promise.all([storesOf(data), getActiveStoreId()]);
    const store = stores.find((s) => s.id === activeId) ?? stores[0] ?? null;

    const user: User = {
      ...data.user,
      store,
      stores,
      ownedStore: data.stores[0] ?? null,
      unread_counts: data.unread_counts,
      // Filled in by the header's poller (UnreadPoller), from the chat list:
      // every Server Action reads the session, so it stays one call here
      store_unread_counts: null,
      kyc_status: data.kyc_status,
      active_mode: data.active_mode,
    };
    return { user, ended: false };
  } catch (error) {
    unstable_rethrow(error);
    if (isSessionRefused(error)) return { user: null, ended: true };
    // Any other API failure shouldn't take the whole site down
    console.error("[session] failed to load the current user", error);
    return { user: null, ended: false };
  }
});

// The signed-in user for Server Components, Server Actions and Route
// Handlers. An ended session goes to sign-in with ?session=expired, which
// makes the proxy delete the stale cookie
export const getCurrentUser = cache(async (): Promise<User | null> => {
  const { user, ended } = await getSession();
  if (ended) return redirectToSignIn(await resolveLocale());
  return user;
});
