import "server-only";

import { cache } from "react";
import { unstable_rethrow } from "next/navigation";

import type {
  Alert,
  AlertDetail,
  FeedPage,
  SavedPage,
  ViewedListing,
} from "@/types/saved";

import { api, type RequestOptions } from "./client";
import { NotFoundError } from "./errors";

// Everything here is per user, so never cached
const PRIVATE: RequestOptions = { cache: "no-store" };

type Envelope<T> = { data: T };

// The largest page the saved list is asked for
const ALL_PER_PAGE = 100;
const MAX_PAGES = 10;

// null = couldn't load it (not the same as having nothing)
async function read<T>(label: string, load: () => Promise<T>): Promise<T | null> {
  try {
    return await load();
  } catch (error) {
    unstable_rethrow(error);
    console.error(`[saved] failed to load ${label}`, error);
    return null;
  }
}

export const getSavedListings = cache(
  async (page = 1, perPage = 24): Promise<SavedPage | null> =>
    read("the saved listings", async () => {
      const res = await api.get<Envelope<SavedPage>>("/v1/saved", {
        ...PRIVATE,
        query: { page: page > 1 ? page : undefined, per_page: perPage },
      });
      return res.data;
    }),
);

// The ids behind the filled hearts. Loaded in the background, so an expired
// session never sends the visitor to sign-in from here
export async function getSavedIds(): Promise<number[]> {
  const ids = await read("the saved ids", async () => {
    const found: number[] = [];
    let page = 1;
    let lastPage = 1;
    do {
      const res = await api.get<Envelope<SavedPage>>("/v1/saved", {
        ...PRIVATE,
        skipAuthRedirect: true,
        query: { page, per_page: ALL_PER_PAGE },
      });
      found.push(...res.data.data.map((listing) => listing.id));
      lastPage = res.data.meta.last_page;
      page += 1;
    } while (page <= Math.min(lastPage, MAX_PAGES));
    return found;
  });
  return ids ?? [];
}

export const getAlerts = cache(async (): Promise<Alert[] | null> =>
  read("the alerts", async () => {
    const res = await api.get<Envelope<Alert[]>>("/v1/alerts", PRIVATE);
    return res.data;
  }),
);

// null = not theirs or gone; other failures throw, for the error page
export const getAlert = cache(async (id: number): Promise<AlertDetail | null> => {
  try {
    const res = await api.get<Envelope<AlertDetail>>(`/v1/alerts/${id}`, PRIVATE);
    return res.data;
  } catch (error) {
    if (error instanceof NotFoundError) return null;
    throw error;
  }
});

export const getRecentlyViewed = cache(async (): Promise<ViewedListing[]> => {
  const listings = await read("the recently viewed listings", async () => {
    const res = await api.get<Envelope<ViewedListing[]>>(
      "/v1/me/recently-viewed",
      PRIVATE,
    );
    return res.data;
  });
  return listings ?? [];
});

export const getFollowedFeed = cache(async (perPage = 8): Promise<FeedPage | null> =>
  read("the followed stores feed", async () => {
    const res = await api.get<Envelope<FeedPage>>(
      "/v1/my/followed-stores/feed",
      { ...PRIVATE, query: { per_page: perPage } },
    );
    return res.data;
  }),
);
