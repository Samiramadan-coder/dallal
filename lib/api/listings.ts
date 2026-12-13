import "server-only";

import { cache } from "react";
import { unstable_rethrow } from "next/navigation";

import { listings as mockListings } from "@/constants/marketplace";
import { actingAs } from "@/lib/active-store";
import { readHeaders, type ListingMode } from "@/lib/listing-mode";
import { requireStore } from "@/lib/store-session";
import type {
  BulkUpload,
  Listing,
  ListingStatus,
  MyListings,
  PageMeta,
  StoreListings,
  StoreListingsQuery,
} from "@/types/listing";
import { STORE_EDITORS } from "@/types/my-store";

import { api, type RequestOptions } from "./client";
import { NotFoundError } from "./errors";

// Tag of every public listing read (listing pages, store listings), to
// refresh them early after a seller changes a listing. Otherwise they catch
// up within a minute, which also keeps live prices fresh
export const LISTINGS_TAG = "listings";

const PUBLIC: RequestOptions = { auth: false, next: { revalidate: 60, tags: [LISTINGS_TAG] } };

type Envelope<T> = { data: T };

const EMPTY_COUNTS = {} as MyListings["counts"];

// A list without pages (or that failed) is one page
function pageMeta(meta: PageMeta | undefined, count: number): PageMeta {
  return meta ?? { current_page: 1, last_page: 1, total: count };
}

// The store's listings in store mode, the user's own otherwise, with counts
// per status. Per user, never cached. Reading needs any role in the store
export const getMyListings = cache(
  async (mode: ListingMode, status?: ListingStatus, page?: number, q?: string): Promise<MyListings> => {
    try {
      const headers = await readHeaders(mode);
      const res = await api.get<Envelope<MyListings>>("/v1/my/listings", {
        cache: "no-store",
        headers,
        query: { status, q: q?.trim() || undefined, page: page && page > 1 ? page : undefined },
      });
      const data = res.data.data ?? [];
      return { counts: res.data.counts ?? EMPTY_COUNTS, data, meta: pageMeta(res.data.meta, data.length) };
    } catch (error) {
      unstable_rethrow(error);
      console.error("[listings] failed to load my listings", error);
      return { counts: EMPTY_COUNTS, data: [], meta: pageMeta(undefined, 0) };
    }
  },
);

// What buyers see (active, reserved or sold, of an open store): public and
// cached, for the listing page. null = not found or not visible
export const getListing = cache(async (listingId: number): Promise<Listing | null> => {
  try {
    const res = await api.get<Envelope<Listing>>(`/v1/listings/${listingId}`, PUBLIC);
    return res.data;
  } catch (error) {
    if (error instanceof NotFoundError) return null;
    throw error;
  }
});

// The seller's full view (hidden fields, reasons, expiry), for editing.
// null = not theirs or gone
export const getMyListing = cache(
  async (mode: ListingMode, listingId: number): Promise<Listing | null> => {
    try {
      const headers = await readHeaders(mode);
      const res = await api.get<Envelope<Listing>>(`/v1/listings/${listingId}`, {
        cache: "no-store",
        headers,
      });
      return res.data;
    } catch (error) {
      if (error instanceof NotFoundError) return null;
      throw error;
    }
  },
);

// The store page's listings: category tabs with counts, search, filters and
// sort, all done by the API. Public and the same for everyone
export const getStoreListings = cache(
  async (storeId: number, query: StoreListingsQuery = {}): Promise<StoreListings> => {
    try {
      const res = await api.get<Envelope<StoreListings>>(`/v1/stores/${storeId}/listings`, {
        ...PUBLIC,
        query,
      });
      const data = res.data.data ?? [];
      return { tabs: res.data.tabs ?? [], data, meta: pageMeta(res.data.meta, data.length) };
    } catch (error) {
      unstable_rethrow(error);
      console.error(`[listings] failed to load the listings of store ${storeId}`, error);
      return { tabs: [], data: [], meta: pageMeta(undefined, 0) };
    }
  },
);

// Newest listings of the country, or of one of its cities, for the home page.
// TODO: mock until the API has a public feed; it will do the filtering
export async function getLatestListings({
  limit = 8,
}: {
  country?: string;
  city?: number;
  limit?: number;
}) {
  return [...mockListings].sort((a, b) => a.ageHours - b.ageHours).slice(0, limit);
}

// The browse page's listings for the URL's filters (see lib/browse-params).
// TODO: mock until the API has a public search (e.g. GET /v1/listings with
// `query` passed as is); it will do the filtering, sorting and paging
export async function searchListings(query: Record<string, string>) {
  const data = mockListings;
  const meta: PageMeta = {
    current_page: Math.max(1, Number(query.page) || 1),
    last_page: 1,
    total: data.length,
  };
  return { data, meta };
}

// A bulk upload of the managed store, polled while it's checked or
// processed. null = not found
export async function getBulkUpload(uploadId: number): Promise<BulkUpload | null> {
  const { store } = await requireStore(STORE_EDITORS);
  try {
    const res = await api.get<Envelope<BulkUpload>>(
      `/v1/my/stores/${store.id}/bulk-uploads/${uploadId}`,
      { cache: "no-store", headers: actingAs(store.id) },
    );
    return res.data;
  } catch (error) {
    if (error instanceof NotFoundError) return null;
    throw error;
  }
}
