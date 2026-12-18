// "Saved & alerts": saved listings, search alerts and recently viewed

import type { PageMeta } from "./listing";
import type { Money } from "./plans";
import type { ListingCard } from "./search";

export type PriceChange = {
  amount: Money;
  percent: number;
  direction: "up" | "down" | "same";
};

export type SavedListing = ListingCard & {
  // false once sold, paused or removed
  available: boolean;
  saved_at: string;
  price_at_save: Money | null;
  price_change: PriceChange | null;
};

export type SavedPage = { data: SavedListing[]; meta: PageMeta };

export type FeedPage = { data: ListingCard[]; meta: PageMeta };

export type ViewedListing = ListingCard & { viewed_at: string };

export type AlertFrequency = "instant" | "daily";

// The search an alert matches, as GET /v1/listings/search takes it
export type AlertParams = {
  q?: string | null;
  category?: string | null;
  type?: string | null;
  filters?: Record<
    string,
    string | number | (string | number)[] | { min?: number; max?: number }
  >;
  price_min?: number | string | null;
  price_max?: number | string | null;
  city_id?: number | string | null;
  store_id?: number | string | null;
  seller_type?: string | null;
  delivery?: string | number | null;
};

export type Alert = {
  id: number;
  name: string | null;
  // Upper-case country code
  country: string;
  category: string | null;
  params: AlertParams;
  frequency: AlertFrequency;
  // Localized by the API
  frequency_label: string;
  is_active: boolean;
  matches_count: number;
  // Matched, not sent yet
  new_matches_count: number | null;
  last_sent_at: string | null;
  created_at: string;
};

export type AlertDetail = Alert & {
  // The latest 20
  matches: (ListingCard & { matched_at: string })[];
};
