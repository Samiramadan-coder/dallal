import "server-only";

import { unstable_rethrow } from "next/navigation";

import type { MapBranches } from "@/types/map";
import type { MarketHome } from "@/types/market";
import type { ListingCard, SearchResult } from "@/types/search";
import type { StorePage } from "@/types/store-page";

import { api, type QueryParams, type RequestOptions } from "./client";

// The API has no list of every page, so the sitemap is put together from the
// public search, market and map. Cached for an hour
const HOURLY: RequestOptions = {
  auth: false,
  next: { revalidate: 3600, tags: ["sitemap"] },
};
// The most the search gives in one page
const PER_PAGE = 50;
// 10,000 listings per list: a stop, so a bad last_page can't loop on and on
const MAX_PAGES = 200;
// Requests at a time, to stay clear of the API's rate limit
const BATCH = 5;

// null = the call failed: that part is left out, the rest still goes in
async function load<T>(path: string, query: QueryParams = {}): Promise<T | null> {
  try {
    const res = await api.get<{ data: T }>(path, { ...HOURLY, query });
    return res.data;
  } catch (error) {
    unstable_rethrow(error);
    console.error(`[sitemap] failed to load ${path}`, error);
    return null;
  }
}

async function inBatches<T, R>(items: T[], run: (item: T) => Promise<R>): Promise<R[]> {
  const results: R[] = [];
  for (let i = 0; i < items.length; i += BATCH) {
    results.push(...(await Promise.all(items.slice(i, i + BATCH).map(run))));
  }
  return results;
}

async function allPages(path: string, country: string): Promise<ListingCard[]> {
  const read = (page: number) =>
    load<SearchResult>(path, { country, page, per_page: PER_PAGE });

  const first = await read(1);
  if (!first) return [];
  const last = Math.min(first.meta.last_page, MAX_PAGES);
  const rest = await inBatches(
    Array.from({ length: Math.max(last - 1, 0) }, (_, i) => i + 2),
    read,
  );
  return [first, ...rest].flatMap((page) => page?.data ?? []);
}

export type SitemapData = {
  listings: ListingCard[];
  storeSlugs: string[];
  marketCategories: string[];
};

// `country` is upper-case ("AE")
export async function getSitemapData(country: string): Promise<SitemapData> {
  const [search, market, map] = await Promise.all([
    allPages("/v1/listings/search", country),
    load<MarketHome>("/v1/market", { country }),
    load<MapBranches>("/v1/map/branches", { country }),
  ]);
  const marketCategories = (market?.categories ?? [])
    .filter((category) => category.count > 0)
    .map((category) => category.key);
  const personal: ListingCard[] = [];
  for (const key of marketCategories) {
    personal.push(...(await allPages(`/v1/market/${encodeURIComponent(key)}`, country)));
  }

  const listings = [
    ...new Map([...search, ...personal].map((l) => [l.id, l])).values(),
  ].filter((l) => l.status !== "sold");

  // Stores are known by id only (on the map, or selling something); their
  // page gives the slug
  const storeIds = new Set([
    ...(map?.data ?? []).map((branch) => branch.store_id),
    ...listings.filter((l) => l.seller.type === "store").map((l) => l.seller.id),
  ]);
  const stores = await inBatches([...storeIds], (id) => load<StorePage>(`/v1/stores/${id}`));

  return {
    listings,
    marketCategories,
    // Paused and suspended stores are noindex, and a store has one country
    storeSlugs: stores
      .filter((s) => s !== null)
      .filter((s) => s.available && s.country.toUpperCase() === country)
      .map((s) => s.slug),
  };
}
