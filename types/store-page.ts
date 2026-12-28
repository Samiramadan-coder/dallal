// A store's page and what its owner edits: /v1/stores/* and /v1/my/stores/*
import type { Money } from "./plans";
import type { Listing } from "./listing";

export type StoreCity = { id: number; name: string };

// Both languages, as the owner sends and edits them
export type Translations = { ar: string; en: string };

// Kept a string: a value added on the API must not break the page
export type StoreStatus = "active" | "paused" | "suspended" | (string & {});

// Days are sun…sat; each day holds [open, close] pairs ("10:00"), so a day
// can have a break. A day left out is closed. Empty ({}) when not set
export type WeekDay = "sun" | "mon" | "tue" | "wed" | "thu" | "fri" | "sat";
export type OpeningHours = Partial<Record<WeekDay, [string, string][]>>;

// The keys the owner can fill; only the filled ones come back. Texts are in
// the request's language ({} when none)
export const POLICY_KEYS = [
  "exchange",
  "return",
  "buyback",
  "custom_orders",
  "certificates",
] as const;
export type PolicyKey = (typeof POLICY_KEYS)[number];
export type StorePolicies = Partial<Record<PolicyKey, string>>;

export type StoreBranch = {
  id: number;
  // null for the main shop
  name: string | null;
  is_main: boolean;
  city: StoreCity;
  address: string;
  lat: number;
  lng: number;
  phone: string | null;
  hours: OpeningHours;
  // null when the branch has no hours
  open_now: boolean | null;
  exterior_photo_url: string | null;
};

// Today's price per karat, with the store's usual making charge (null when
// the store set none: total = price)
export type StoreGoldPrice = {
  karat: string;
  label: string;
  price_per_gram: Money;
  making_per_gram: Money | null;
  total_per_gram: Money;
};

// Uploads send photos[] with photo_kinds[] (inside / outside)
export type PhotoKind = "inside" | "outside";
export type StorePhoto = { url: string; kind: PhotoKind | (string & {}) };

export function photoUrl(photo: StorePhoto): string {
  return photo.url;
}

export type StoreCollection = {
  id: number;
  name: string;
  listing_ids: number[];
};

export type StoreTrust = {
  // Percent; null until there is enough to measure
  response_rate: number | null;
  response_time_avg_minutes: number | null;
  sold_count: number;
  followers_count: number;
  offer_commitment_rate: number | null;
};

export type StoreReviewsSummary = {
  count: number;
  // 1–5; null without reviews
  average: number | null;
  axes: {
    accuracy: number | null;
    response: number | null;
    fair_price: number | null;
  };
};

// The licence number comes masked ("CN•••••567")
export type StoreLicence = {
  number: string;
  authority: string;
  country: string;
};

// GET /v1/stores/{country}/{slug} and GET /v1/stores/{id}: the public page.
// A store that isn't open answers available: false with status_label and no
// gold prices
export type StorePage = {
  id: number;
  slug: string;
  // The canonical page URL on the website
  url: string;
  // In the request's language
  name: string;
  names: Translations;
  logo_url: string | null;
  cover_url: string | null;
  verified: boolean;
  // e.g. "AE"
  country: string;
  city: StoreCity | null;
  available: boolean;
  status: StoreStatus;
  status_label: string;
  founded_year: number | null;
  joined_at: string;
  description: string | null;
  about: string | null;
  specialities: string[];
  brands: string[];
  photos: StorePhoto[];
  policies: StorePolicies;
  delivers_in_country: boolean;
  // Takes sell requests: people can offer it their gold
  buys_gold?: boolean;
  trust: StoreTrust;
  gold_prices: StoreGoldPrice[];
  // Approved branches only
  branches: StoreBranch[];
  collections: StoreCollection[];
  licence: StoreLicence | null;
  reviews: StoreReviewsSummary;
  // Always false for a guest
  is_following: boolean;
  // Other stores' listings, for a store that isn't open (empty otherwise).
  // Whole listings, not search cards
  similar_listings?: Listing[];
};

// GET /v1/stores/{id}/share
export type StoreShare = {
  url: string;
  // An SVG image
  qr_svg_url: string;
};

// GET /v1/my/followed-stores
export type FollowedStore = {
  id: number;
  name: string;
  slug: string;
  country: string;
  logo_url: string | null;
  available: boolean;
};
