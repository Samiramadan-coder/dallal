import "server-only";

import { cache } from "react";
import { unstable_rethrow } from "next/navigation";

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
  UnavailableListing,
} from "@/types/listing";
import type { SearchResult } from "@/types/search";
import { STORE_EDITORS } from "@/types/my-store";

import { api, type QueryParams, type RequestOptions } from "./client";
import { NotFoundError, UnauthorizedError, ValidationError } from "./errors";
import { getCountryCode } from "./selected-country";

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

// What buyers see on the listing page
const BUYER_VISIBLE: readonly ListingStatus[] = ["active", "reserved", "sold"];

// The body of a 404 store_unavailable, or undefined for any other 404
function unavailableFrom(error: NotFoundError): UnavailableListing | undefined {
  const data = (error.body as { data?: UnavailableListing | null } | undefined)?.data;
  return data?.code === "store_unavailable" && data.store ? data : undefined;
}

// The signed-in read: the same listing, and the API adds it to the user's
// "Recently viewed", so no second request is needed for that. Its owner
// gets their own view of any status: keep only what buyers would see.
// null = fall back to the public read (signed out meanwhile)
async function readSignedIn(listingId: number, lat?: number, lng?: number, country?: string) {
  try {
    const res = await api.get<Envelope<Listing>>(`/v1/listings/${listingId}`, {
      cache: "no-store",
      skipAuthRedirect: true,
      query: { lat, lng, country },
    });
    return BUYER_VISIBLE.includes(res.data.status) ? res.data : undefined;
  } catch (error) {
    if (error instanceof NotFoundError) return unavailableFrom(error);
    if (error instanceof UnauthorizedError) return null;
    throw error;
  }
}

// What buyers see (active, reserved or sold, of an open store), for the
// listing page: public and cached for guests. With the visitor's location,
// `branch` is the nearest one and carries its distance. A paused or suspended
// store's comes back as UnavailableListing. null = not found or not visible.
// (Primitives rather than an object, so cache() matches repeat calls:
// generateMetadata and the page share one request)
export const getListing = cache(
  async (
    listingId: number,
    lat?: number,
    lng?: number,
    signedIn = false,
    // The visitor's browse country ("SA"): a listing elsewhere then carries
    // `abroad`, with about its price in that country's currency
    country?: string,
  ): Promise<Listing | UnavailableListing | null> => {
    if (signedIn) {
      const listing = await readSignedIn(listingId, lat, lng, country);
      if (listing !== null) return listing ?? null;
    }
    try {
      const res = await api.get<Envelope<Listing>>(`/v1/listings/${listingId}`, {
        ...PUBLIC,
        query: { lat, lng, country },
      });
      return res.data;
    } catch (error) {
      if (error instanceof NotFoundError) return unavailableFrom(error) ?? null;
      throw error;
    }
  },
);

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

// The public search: browse results with their facets. The API does the
// filtering, sorting and paging (see lib/search-query for the params)
export async function searchListings(query: QueryParams): Promise<SearchResult> {
  const country = (await getCountryCode()).toUpperCase();
  try {
    const res = await api.get<Envelope<SearchResult>>("/v1/listings/search", {
      ...PUBLIC,
      query: { ...query, country },
    });
    return res.data;
  } catch (error) {
    // A filter the API doesn't take (stale URL): no matches, not a crash
    if (!(error instanceof ValidationError)) throw error;
    console.error("[listings] the search rejected its filters", error);
    return {
      country,
      data: [],
      facets: {},
      meta: { current_page: 1, last_page: 1, total: 0, per_page: 0, from: null, to: null },
    };
  }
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
