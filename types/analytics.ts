// Store analytics: GET /v1/my/stores/{id}/analytics, …/sales-report and
// …/analytics/export (owner or manager), POST /v1/analytics/events (anyone)
import type { Money } from "./plans";

// An amount as the API formatted it; a dash when there is none
export function showMoney(money: Money | null | undefined): string {
  return money?.formatted ?? "—";
}

export const ANALYTICS_RANGES = ["7d", "30d", "90d", "this_month", "last_month"] as const;
export type AnalyticsRange = (typeof ANALYTICS_RANGES)[number];
export const DEFAULT_RANGE: AnalyticsRange = "30d";

export type RangeInfo = {
  key: AnalyticsRange | (string & {});
  // In the request's language: "آخر 7 أيام"
  label: string;
  // YYYY-MM-DD
  from: string;
  to: string;
  previous: { from: string; to: string };
};

// The counters, as keys of each series row. Kept open: a metric added on
// the API must not break the page
export type MetricKey =
  | "store_visits"
  | "listing_views"
  | "call_clicks"
  | "whatsapp_clicks"
  | "directions_clicks"
  | "chats_started"
  | "offers_received"
  | "new_followers"
  | "map_impressions"
  | "map_pin_taps"
  | "map_directions_taps"
  | "sell_request_offers_sent"
  | "sell_request_offers_accepted"
  | "sales"
  | "deals_completed"
  | "purchases"
  | "sales_amount";

// value/previous are Money for sales_amount, counts otherwise.
// change_percent is null when the previous is 0
export type Kpi = {
  key: MetricKey | (string & {});
  label: string;
  value: number | Money | null;
  previous: number | Money | null;
  change_percent: number | null;
};

// One row per day; sales_amount is a plain amount here
export type SeriesRow = { date: string } & Partial<Record<MetricKey, number>>;

export type StoreAnalytics = {
  store_id: number;
  range: RangeInfo;
  followers: number;
  kpis: Kpi[];
  series: SeriesRow[];
};

export type SaleDeal = {
  id: number;
  listing: { id: number; title: string };
  quantity: number;
  amount: Money | null;
  status: string;
  status_label: string;
  sold_at: string;
  completed_at: string | null;
};

export type TopListing = {
  id: number;
  title: string;
  views: number;
  offers: number;
  sold: number;
  revenue: Money | null;
};

// The amounts can be null when there is nothing to count (average_sale is
// null with no sales; Apidog only shows filled-in examples)
export type SalesReport = {
  store_id: number;
  range: RangeInfo;
  totals: {
    // Declared sales (deals the store marked sold)
    sales: number;
    revenue: Money | null;
    average_sale: Money | null;
    // Confirmed by the buyer
    deals_completed: number;
    // Bought from individuals (sell requests)
    purchases: number;
    purchases_amount: Money | null;
    previous_revenue: Money | null;
    revenue_change_percent: number | null;
  };
  // Newest first
  deals: SaleDeal[];
  // Up to 10
  top_listings: TopListing[];
};

export const EXPORT_REPORTS = ["analytics", "sales"] as const;
export const EXPORT_FORMATS = ["xlsx", "csv"] as const;

// Calls, WhatsApp and directions taps outside the map. Each names one of
// the listing, the branch or the store it came from
export const CONTACT_EVENT_TYPES = ["call_click", "whatsapp_click", "directions_click"] as const;
export type ContactEventType = (typeof CONTACT_EVENT_TYPES)[number];
export type ContactSource = { listing_id: number } | { store_id: number } | { branch_id: number };
export type ContactEvent = { type: ContactEventType } & ContactSource;
