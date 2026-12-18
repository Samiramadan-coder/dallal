export type BillingCycle = "monthly" | "yearly";

export interface Money {
  amount: number;
  currency: string;
  // Localized by the API: "1,430 د.إ"
  formatted: string;
}

// null = unlimited; 0 = not included; flags are 0 / 1
export interface PlanLimits {
  active_listings: number | null;
  photos_per_listing: number | null;
  videos_per_listing: number | null;
  offers_per_month: number | null;
  sell_request_head_start_minutes: number;
  branches: number | null;
  featured_per_month: number | null;
  boost_credits_per_month: number | null;
  team_members: number | null;
  analytics_export: number;
  listings_api: number;
  countries: number | null;
}

type PlanKey = "gold" | "diamond_vip";

export interface Plan {
  key: PlanKey | (string & {});
  name: string;
  trial_days: number;
  prices: Record<BillingCycle, Money>;
  // Percent added at checkout when prices_include_vat is false
  vat_rate: number;
  prices_include_vat: boolean;
  limits: PlanLimits;
}
