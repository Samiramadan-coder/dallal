// The Boosts API (/v1/boosts/prices, /v1/listings/{id}/boost, /v1/my/boosts).
// Labels come back translated for the request's Accept-Language

import type { Money } from "./plans";

export const BOOST_TYPES = ["bump", "featured", "pinned"] as const;
export type BoostType = (typeof BOOST_TYPES)[number];

export function isBoostType(value: unknown): value is BoostType {
  return (BOOST_TYPES as readonly unknown[]).includes(value);
}

// credits / free_featured: a store's plan, starts at once. card: also
// individuals (market listings); starts when paid
export type BoostPayWith = "credits" | "free_featured" | "card";

// GET /v1/boosts/prices: before VAT unless prices_include_vat
export type BoostPrice = {
  type: BoostType;
  label: string;
  effect: string;
  price: Money;
  // null = once (Bump)
  duration_days: number | null;
  // What it costs in plan credits
  credits: number;
  // A free Featured buys this one
  free_featured: boolean;
};

export type BoostPrices = {
  country: string;
  vat_rate: number;
  prices_include_vat: boolean;
  boosts: BoostPrice[];
};

// pending_payment until the card is paid
export type BoostStatus = "pending_payment" | "active" | "ended" | (string & {});

export type Boost = {
  id: number;
  type: BoostType;
  type_label: string;
  listing: { id: number; title: string; status: string };
  store_id: number | null;
  pay_with: BoostPayWith;
  pay_with_label: string;
  credits_used: number;
  payment_id: number | null;
  status: BoostStatus;
  status_label: string;
  // Ends within 48 hours
  expiring: boolean;
  starts_at: string | null;
  ends_at: string | null;
  created_at: string;
};

// The store's balances this month (from its subscription)
export type BoostCredits = { featured: number; boost: number };

// What the listings page loads once for every row's Boost dialog
export type BoostContext = {
  prices: BoostPrices;
  // null for an individual: they pay by card only
  credits: BoostCredits | null;
};
