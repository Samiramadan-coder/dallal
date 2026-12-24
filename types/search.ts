// GET /v1/listings/search and GET /v1/home. Labels and formatted amounts come
// back for the request's Accept-Language

import type { PageMeta } from "./listing";
import type { Money } from "./plans";
import type { MetalPrices } from "./prices";

// pinned, featured, live, great_price, fair_price, above_market,
// verified_merchant, lab_grown, accessory
export type ListingCardBadge = { key: string; label: string };

export type ListingCard = {
  id: number;
  title: string;
  category: string;
  category_name: string;
  type: string | null;
  pricing_mode: "live" | "fixed";
  price: Money;
  karat: string | null;
  weight_g: number | null;
  cover: { url: string; thumb_url: string | null } | null;
  city: { id: number; name: string } | null;
  seller: {
    type: "store" | "individual" | (string & {});
    id: number;
    // null for some individuals
    name: string | null;
    verified: boolean;
  };
  badges: ListingCardBadge[];
  fair_price: string | null;
  status: string;
  material_status?: string | null;
  material_status_label?: string | null;
  // Only when the request sent a location
  distance_km: number | null;
  published_at: string | null;
};

export type FacetValue<V = string> = { value: V; label: string; count: number };

export type OptionsFacet = {
  label: string;
  kind: "select" | "multiselect" | "bool";
  values: FacetValue<string | boolean>[];
};

export type RangeFacet = {
  label: string;
  kind: "number" | "unit_number";
  min: number | null;
  max: number | null;
  unit?: string;
};

export type SearchFacet = OptionsFacet | RangeFacet;

// Without a category: `categories`. With one: `type` and each filterable
// field that has matches, keyed by field key
export type SearchFacets = {
  categories?: FacetValue[];
  [key: string]: SearchFacet | FacetValue[] | undefined;
};

export type SearchMeta = PageMeta & {
  per_page: number;
  from: number | null;
  to: number | null;
};

export type SearchResult = {
  country: string;
  data: ListingCard[];
  facets: SearchFacets;
  meta: SearchMeta;
};

export type HomeCategory = {
  key: string;
  name: string;
  icon: string;
  audience: "merchant" | "individual_market";
  listings_count: number;
};

export type HomeShop = {
  id: number;
  name: string;
  slug: string;
  logo_url: string | null;
  city: { id: number; name: string } | null;
  verified: boolean;
  plan: string | null;
  listings_count: number;
};

export type HomeData = {
  country: string;
  prices: MetalPrices;
  categories: HomeCategory[];
  featured: ListingCard[];
  latest_near_you: ListingCard[];
  verified_shops: HomeShop[];
  // The individual market's listings, kept apart from the stores' ones
  individual_market: ListingCard[];
  sell_gold: { title: string; subtitle: string; action: string } | null;
};
