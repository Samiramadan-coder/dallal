// The store page's listing filters, as URL params. Read on the server to ask
// GET /stores/{id}/listings; written by the filters in the browser (the
// page then renders again on the server). Usable on both

import {
  createLoader,
  parseAsInteger,
  parseAsString,
  parseAsStringLiteral,
  type inferParserType,
} from "nuqs/server";

import { STORE_LISTING_SORTS, type StoreListingsQuery } from "@/types/listing";

export const DEFAULT_SORT = "newest";

export const storeListingParams = {
  category: parseAsString.withDefault(""),
  karat: parseAsString.withDefault(""),
  sort: parseAsStringLiteral(STORE_LISTING_SORTS).withDefault(DEFAULT_SORT),
  page: parseAsInteger.withDefault(1),
  q: parseAsString.withDefault(""),
  // Price, in the country's currency
  min: parseAsInteger,
  max: parseAsInteger,
  // Weight, in grams
  wmin: parseAsInteger,
  wmax: parseAsInteger,
};

export type StoreListingParams = inferParserType<typeof storeListingParams>;

export const loadStoreListingParams = createLoader(storeListingParams);

// Empty values are left out of the request
export function toStoreListingsQuery(params: StoreListingParams): StoreListingsQuery {
  return {
    category: params.category || undefined,
    karat: params.karat || undefined,
    sort: params.sort,
    q: params.q.trim() || undefined,
    min_price: params.min ?? undefined,
    max_price: params.max ?? undefined,
    min_weight: params.wmin ?? undefined,
    max_weight: params.wmax ?? undefined,
    page: params.page > 1 ? params.page : undefined,
  };
}
