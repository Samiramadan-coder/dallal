import "server-only";

import { cache } from "react";
import { unstable_rethrow } from "next/navigation";

import { readHeaders } from "@/lib/listing-mode";
import type { MarketHome, MyMarket } from "@/types/market";
import type { SearchResult } from "@/types/search";

import { api, type QueryParams, type RequestOptions } from "./client";
import { NotFoundError, ValidationError } from "./errors";
import { LISTINGS_TAG } from "./listings";
import { getCountryCode } from "./selected-country";

const PUBLIC: RequestOptions = { auth: false, next: { revalidate: 60, tags: [LISTINGS_TAG] } };

type Envelope<T> = { data: T };

// The category tiles with their counts, and the latest listings
export const getMarket = cache(async (): Promise<MarketHome> => {
  const country = (await getCountryCode()).toUpperCase();
  const res = await api.get<Envelope<MarketHome>>("/v1/market", { ...PUBLIC, query: { country } });
  return res.data;
});

// One market category, filtered, sorted and paged by the API like the search.
// null = not a market category
export async function getMarketCategory(
  key: string,
  query: QueryParams,
): Promise<SearchResult | null> {
  const country = (await getCountryCode()).toUpperCase();
  try {
    const res = await api.get<Envelope<SearchResult>>(`/v1/market/${encodeURIComponent(key)}`, {
      ...PUBLIC,
      query: { ...query, country },
    });
    return res.data;
  } catch (error) {
    if (error instanceof NotFoundError) return null;
    // A filter the API doesn't take (stale URL): no matches, not a crash
    if (!(error instanceof ValidationError)) throw error;
    console.error("[market] the category rejected its filters", error);
    return {
      country,
      data: [],
      facets: {},
      meta: { current_page: 1, last_page: 1, total: 0, per_page: 0, from: null, to: null },
    };
  }
}

// My personal listings with the limit. Per user, never cached. null = failed
// to load (the limit is then just not shown; the API still enforces it)
export const getMyMarket = cache(async (): Promise<MyMarket | null> => {
  try {
    const headers = await readHeaders("personal");
    const res = await api.get<Envelope<MyMarket>>("/v1/my/market", { cache: "no-store", headers });
    return res.data;
  } catch (error) {
    unstable_rethrow(error);
    console.error("[market] failed to load my market listings", error);
    return null;
  }
});
