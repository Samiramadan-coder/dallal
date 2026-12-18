// The individual market (GET /v1/market, /v1/market/{category}, /v1/my/market)

import type { Listing, ListingStatus, PageMeta } from "./listing";
import type { ListingCard } from "./search";

export type MarketCategoryTile = {
  key: string;
  name: string;
  icon: string;
  // null until the admin uploads one
  image: string | null;
  badge: string | null;
  count: number;
};

export type MarketHome = {
  country: string;
  categories: MarketCategoryTile[];
  latest: ListingCard[];
};

// Active listings, live or waiting for review, out of the allowed number
export type MarketLimit = { active: number; max: number };

export type MyMarket = {
  limit: MarketLimit;
  counts: Record<ListingStatus, number>;
  data: Listing[];
  meta: PageMeta;
};
