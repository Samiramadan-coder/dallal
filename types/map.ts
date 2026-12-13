// The stores map API (GET /v1/map/branches, .../{id}/card, POST /v1/map/events)

import type { Money } from "@/types/plans";
import type { ListingCard } from "@/types/search";

// One pin: an approved branch of an open verified store
export type MapBranch = {
  id: number;
  store_id: number;
  lat: number;
  lng: number;
  name: string;
  logo_url: string | null;
  vip: boolean;
  // null when the branch has no hours
  open_now: boolean | null;
  rating: number | null;
  // Only when the request sent a lat/lng
  distance_km: number | null;
};

export type MapBranches = {
  country: string;
  // Ordered by distance, then rating
  data: MapBranch[];
  total: number;
  // More than the API's 2,000 pins matched
  truncated: boolean;
};

export type MapGoldPrice = {
  karat: string;
  label: string;
  price_per_gram: Money;
  // The store's usual making charge
  making_per_gram: Money | null;
  total_per_gram: Money;
};

export type MapCard = {
  branch: {
    id: number;
    name: string;
    is_main: boolean;
    city: { id: number; name: string } | null;
    address: string | null;
    lat: number;
    lng: number;
    open_now: boolean | null;
    // Only when closed
    opens_at: string | null;
    distance_km: number | null;
  };
  store: {
    id: number;
    slug: string;
    url: string;
    name: string;
    logo_url: string | null;
    verified: boolean;
    vip: boolean;
    rating: { average: number | null; count: number } | null;
    offer_commitment_rate: number | null;
    response_time_avg_minutes: number | null;
    buys_gold: boolean;
    delivers_in_country: boolean;
  };
  gold_prices: MapGoldPrice[];
  // Up to 6, featured first
  products: ListingCard[];
  listings_total: number;
  actions: {
    call: string | null;
    directions_url: string;
    store_url: string;
    is_following: boolean;
  };
};

export const mapEventTypes = ["impression", "pin_tap", "directions_tap"] as const;

export type MapEvent = {
  type: (typeof mapEventTypes)[number];
  branch_id: number;
};
