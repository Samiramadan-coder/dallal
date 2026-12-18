import "server-only";

import { cache } from "react";
import { unstable_rethrow } from "next/navigation";

import { api } from "./client";
import { actingAs } from "@/lib/active-store";
import type {
  MakingDefault,
  ManagedCollection,
  MyStore,
  StoreInvitation,
  StoreSettings,
  TeamMember,
} from "@/types/my-store";

// Per user, so never cached across requests. A failure is logged and the
// page gets `fallback` (it leaves that section out or shows it empty).
// With storeId, the request is made as that store (team members)
async function load<T>(path: string, fallback: T, storeId?: number): Promise<T> {
  try {
    const res = await api.get<{ data: T | null }>(path, {
      cache: "no-store",
      headers: storeId ? actingAs(storeId) : undefined,
    });
    return res.data ?? fallback;
  } catch (error) {
    unstable_rethrow(error);
    console.error(`[my-store] failed to load ${path}`, error);
    return fallback;
  }
}

// The stores I own or belong to, with my role in each
export const getMyStores = cache(() => load<MyStore[]>("/v1/my/stores", []));

// Team invitations waiting for me
export const getMyStoreInvitations = cache(() =>
  load<StoreInvitation[]>("/v1/my/store-invitations", []),
);

// Everything the owner can edit; null when it fails or isn't theirs (404)
export const getMyStoreSettings = cache(async (storeId: number) => {
  const settings = await load<StoreSettings | null>(`/v1/my/stores/${storeId}`, null, storeId);
  if (!settings) return null;
  // PHP sends an empty object as []
  if (Array.isArray(settings.policies_i18n)) settings.policies_i18n = null;
  if (Array.isArray(settings.policies)) settings.policies = {};
  return settings;
});

// Owner and manager only
export const getStoreTeam = cache((storeId: number) =>
  load<TeamMember[]>(`/v1/my/stores/${storeId}/team`, [], storeId),
);

export const getMakingDefaults = cache((storeId: number) =>
  load<MakingDefault[]>(`/v1/my/stores/${storeId}/making-defaults`, [], storeId),
);

// Names in both languages, for editing
export const getStoreCollections = cache((storeId: number) =>
  load<ManagedCollection[]>(`/v1/my/stores/${storeId}/collections`, [], storeId),
);
