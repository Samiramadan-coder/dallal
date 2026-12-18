import type { Plan } from "@/types/plans";

/** A cell value: translated label key with optional {n}, a plain string, or included / not included. */
export type FeatureValue =
  | boolean
  | string
  | { key: "unlimited" | "full" | "priority" | "accountManager" }
  | { key: "plusVideo" | "perMonth" | "individualMarket" | "headStart"; n: number };

// null = unlimited, 0 = not included
const count = (n: number | null): FeatureValue =>
  n === null ? { key: "unlimited" } : n > 0 && String(n);

const perMonth = (n: number | null): FeatureValue =>
  n === null ? { key: "unlimited" } : n > 0 && { key: "perMonth", n };

const photos = ({ photos_per_listing: n, videos_per_listing: v }: Plan["limits"]) =>
  n !== null && v ? ({ key: "plusVideo", n } as const) : count(n);

// Perks the plans API doesn't return yet, by plan key
// TODO: drop once /v1/plans returns them
const PERKS: Record<string, { homepagePriority: boolean; support: FeatureValue }> = {
  gold: { homepagePriority: false, support: { key: "priority" } },
  diamond_vip: { homepagePriority: true, support: { key: "accountManager" } },
};
const perks = (plan: Plan) => PERKS[plan.key] ?? PERKS.gold;

/**
 * Features of a plan: shown on the plan cards (card: true) and in the
 * comparison table. `personal` is the free individual account, which has no plan.
 */
export const features: {
  feature: string;
  card: boolean;
  personal: FeatureValue;
  plan: (plan: Plan) => FeatureValue;
}[] = [
  { feature: "activeListings", card: true, personal: { key: "individualMarket", n: 3 }, plan: (p) => count(p.limits.active_listings) },
  { feature: "activeSellRequests", card: false, personal: "5", plan: () => "—" },
  { feature: "photos", card: true, personal: "3", plan: (p) => photos(p.limits) },
  { feature: "merchantCategories", card: false, personal: false, plan: () => true },
  { feature: "branches", card: true, personal: false, plan: (p) => count(p.limits.branches) },
  { feature: "offers", card: true, personal: false, plan: (p) => perMonth(p.limits.offers_per_month) },
  { feature: "earlyAccess", card: true, personal: false, plan: (p) => p.limits.sell_request_head_start_minutes > 0 && { key: "headStart", n: p.limits.sell_request_head_start_minutes } },
  { feature: "freeFeatured", card: true, personal: false, plan: (p) => perMonth(p.limits.featured_per_month) },
  { feature: "boostCredits", card: true, personal: false, plan: (p) => perMonth(p.limits.boost_credits_per_month) },
  { feature: "analytics", card: true, personal: false, plan: () => ({ key: "full" }) },
  { feature: "bulkUpload", card: true, personal: false, plan: () => true },
  { feature: "dataExport", card: true, personal: false, plan: (p) => p.limits.analytics_export > 0 },
  { feature: "listingsApi", card: true, personal: false, plan: (p) => p.limits.listings_api > 0 },
  { feature: "team", card: true, personal: false, plan: (p) => count(p.limits.team_members) },
  { feature: "homepagePriority", card: true, personal: false, plan: (p) => perks(p).homepagePriority },
  { feature: "support", card: true, personal: false, plan: (p) => perks(p).support },
];

export const cardFeatures = features.filter((f) => f.card);

/** Percent saved by paying yearly instead of 12 × monthly; 0 when not cheaper. */
export function yearlySaving({ prices }: Plan): number {
  const full = prices.monthly.amount * 12;
  return full > 0 ? Math.max(0, Math.round((1 - prices.yearly.amount / full) * 100)) : 0;
}

export const boosts = [
  { key: "bump", price: 19, credits: 1, duration: "oneTime" as const },
  { key: "featured", price: 49, credits: 3, duration: 7 },
  { key: "pinned", price: 89, credits: 5, duration: 14 },
] as const;
