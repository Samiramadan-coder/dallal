import "server-only";

import { cache } from "react";
import { unstable_rethrow } from "next/navigation";

import { getAuthToken } from "./auth-token";
import { api } from "./client";
import { NotFoundError } from "./errors";
import type { StoreApplication } from "@/types/store";
import type { FollowedStore, StorePage, StoreShare } from "@/types/store-page";

// Tag of every public store page, to refresh them early after the owner
// edits their store (otherwise they catch up within a minute)
export const STORES_TAG = "stores";

// The signed-in user's store applications, newest first. Never cached:
// our team changes their status
export const getMyStoreApplications = cache(
  async (): Promise<StoreApplication[]> => {
    try {
      const res = await api.get<{ data: StoreApplication[] }>(
        "/v1/stores/applications",
        { cache: "no-store" },
      );
      return res.data;
    } catch (error) {
      unstable_rethrow(error);
      console.error("[stores] failed to load the applications", error);
      return [];
    }
  },
);

// /{country}/store/{slug}. Public and the same for everyone (no token, so
// is_following is always false: read it with isFollowingStore), cached for a
// minute because it carries today's gold prices. null = no such store in
// that country; other failures throw, for the error page
export const getStorePage = cache(
  async (country: string, slug: string): Promise<StorePage | null> => {
    try {
      const res = await api.get<{ data: StorePage }>(
        `/v1/stores/${encodeURIComponent(country.toLowerCase())}/${encodeURIComponent(slug)}`,
        { auth: false, next: { revalidate: 60, tags: [STORES_TAG] } },
      );
      return res.data;
    } catch (error) {
      if (error instanceof NotFoundError) return null;
      throw error;
    }
  },
);

// The same page by id: lets /store/{id} links (e.g. the account menu, which
// only knows the id) redirect to the slug. null when there is none
export const getStoreById = cache(async (storeId: number): Promise<StorePage | null> => {
  try {
    const res = await api.get<{ data: StorePage }>(`/v1/stores/${storeId}`, {
      auth: false,
      next: { revalidate: 60, tags: [STORES_TAG] },
    });
    return res.data;
  } catch (error) {
    if (error instanceof NotFoundError) return null;
    throw error;
  }
});

// The page's link and QR code (an SVG URL)
export const getStoreShare = cache(
  async (storeId: number): Promise<StoreShare | null> => {
    try {
      const res = await api.get<{ data: StoreShare }>(
        `/v1/stores/${storeId}/share`,
        { auth: false, next: { revalidate: 3600, tags: [STORES_TAG] } },
      );
      return res.data;
    } catch (error) {
      unstable_rethrow(error);
      console.error(`[stores] failed to load the share link of ${storeId}`, error);
      return null;
    }
  },
);

// The stores the signed-in user follows. Per user, never cached
export const getFollowedStores = cache(async (): Promise<FollowedStore[]> => {
  try {
    const res = await api.get<{ data: FollowedStore[] }>(
      "/v1/my/followed-stores",
      { cache: "no-store" },
    );
    return res.data;
  } catch (error) {
    unstable_rethrow(error);
    console.error("[stores] failed to load the followed stores", error);
    return [];
  }
});

// For the public store page: false for guests, and an expired session never
// sends the visitor to sign-in from here
export const isFollowingStore = cache(async (storeId: number): Promise<boolean> => {
  if (!(await getAuthToken())) return false;
  try {
    const res = await api.get<{ data: FollowedStore[] }>("/v1/my/followed-stores", {
      cache: "no-store",
      skipAuthRedirect: true,
    });
    return res.data.some((store) => store.id === storeId);
  } catch (error) {
    unstable_rethrow(error);
    return false;
  }
});
