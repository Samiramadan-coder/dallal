import "server-only";

import { cache } from "react";
import { api } from "@/lib/api/client";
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

// The signed-in user for Server Components, Server Actions and Route
// Handlers. `cache` dedupes it per request, so the layout and any page or
// component can call it and /me is only hit once
export const getCurrentUser = cache(async (): Promise<User | null> => {
  if (!(await getAuthToken())) return null;

  try {
    // A 401 redirects to sign-in with ?session=expired, which makes the
    // proxy delete the stale cookie
    const { data } = await api.get<{ data: MeResponse }>("/v1/me");
    const [stores, activeId] = await Promise.all([storesOf(data), getActiveStoreId()]);

    return {
      ...data.user,
      store: stores.find((store) => store.id === activeId) ?? stores[0] ?? null,
      stores,
      ownedStore: data.stores[0] ?? null,
      unread_counts: data.unread_counts,
      kyc_status: data.kyc_status,
      active_mode: data.active_mode,
    };
  } catch (error) {
    unstable_rethrow(error);
    // Any other API failure shouldn't take the whole site down
    console.error("[session] failed to load the current user", error);
    return null;
  }
});

// Cheap check (cookie only, no API call). Fine for UI decisions like
// showing a "Sign in" button; use getCurrentUser() when you need the data
// or a verified session
export async function hasSession(): Promise<boolean> {
  return Boolean(await getAuthToken());
}
