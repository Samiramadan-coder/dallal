// Selling to stores (the /v1/sell-requests, /v1/my/sell-requests and
// /v1/my/stores/{id}/sell-requests endpoints). Requests are private: only verified stores in the city see them.
// Labels come back translated for the request's Accept-Language

import type { PageMeta } from "./listing";
import type { Money } from "./catalog";

export type SellRequestStatus =
  | "under_review"
  | "open"
  | "offer_chosen"
  | "completed"
  | "rejected"
  | "expired"
  | "cancelled";

export type SellDetail = {
  key: string;
  label: string;
  value: unknown;
  value_label: string;
};

// The piece as both the seller and the stores see it
export type SellRequestBase = {
  id: number;
  category: string;
  category_name: string;
  type: string | null;
  type_name: string | null;
  details: SellDetail[];
  // Signed links, valid for one hour
  photos: string[];
  note: string | null;
  expected_price: Money | null;
  // Value of the gold at today's price; null without gold to value
  estimate: Money | null;
  country: string;
  city: { id: number; name: string };
  status: SellRequestStatus;
  status_label: string;
  opened_at: string | null;
  expires_at: string | null;
  offers_count: number;
  created_at: string;
};

// The seller's own request
export type SellRequest = SellRequestBase & {
  merchants_reached: number;
  widened: boolean;
  reject_reason: string | null;
  merchant_hint: string | null;
  // Once an offer is chosen
  deal?: SellDeal | null;
};

export type SellRequestList = {
  // How many of `max_active` open requests are used
  active: number;
  max_active: number;
  data: SellRequest[];
  meta?: PageMeta;
};

export type SellStore = {
  id: number;
  name: string;
  slug: string;
  logo_url: string | null;
};

export type SellOffer = {
  id: number;
  amount: Money;
  note: string | null;
  status: string;
  status_label: string;
  sent_at: string;
  updated_at: string;
  store: SellStore & {
    rating: { average: number | null; count: number };
    // Share of inspected deals that kept the offered price
    offer_commitment_rate: number | null;
  };
  branch: { address: string | null; open_now: boolean | null } | null;
  distance_km: number | null;
};

export type SellAppointment = {
  at: string;
  set_by: string;
  note: string | null;
  branch: { id: number; name: string | null; address: string | null; city: { id: number; name: string } | null } | null;
};

// Why a store pays less than it offered
export const PRICE_REASONS = ["weight_lower", "different_karat", "stones_not_genuine"] as const;
export type PriceReason = (typeof PRICE_REASONS)[number];

// Always there: lowered false, difference 0 while the price is unchanged
export type SellPriceChange = {
  lowered: boolean;
  // Negative when lowered
  difference: Money;
  percent: number;
  reason: PriceReason | null;
  reason_label: string | null;
};

// POST /v1/deals/{id}/review: three axes 1–5 and an optional text
export type SellReviewInput = {
  accuracy: number;
  response: number;
  fair_price: number;
  text: string;
};

export type SellDeal = {
  id: number;
  status: string;
  status_label: string;
  offer_id: number;
  chat_thread_id: number | null;
  offer_amount: Money;
  final_amount: Money | null;
  // The final price against the offer, once the store checked the piece
  price_change: SellPriceChange | null;
  appointment: SellAppointment | null;
  store: SellStore;
  // Only the chosen store learns the name
  seller?: { name: string } | null;
  price_set_at: string | null;
  purchased_at: string | null;
  completed_at: string | null;
  cancelled_at: string | null;
  created_at: string;
};

// The store's own offer on a request
export type SellMyOffer = {
  id: number;
  amount: Money;
  note: string | null;
  // "active" while it waits, "selected" once the seller chose it
  status: string;
  status_label: string;
  sent_at: string;
  updated_at: string;
};

// A request in the store's inbox. The seller stays anonymous
export type SellInboxRequest = SellRequestBase & {
  seller: { type: string; verified: boolean };
  // In the list: not opened yet
  is_new?: boolean;
  my_offer?: SellMyOffer | null;
  deal?: SellDeal | null;
};

export type SellInbox = {
  // Offers the store sent this month. Not sent by the API yet
  offers_used?: number;
  data: SellInboxRequest[];
  meta?: PageMeta;
};

// POST /v1/sell-requests/estimate: today's gold value, without the making
export type SellEstimate = {
  // null for a piece without gold to value
  estimate: Money | null;
  note: string;
};

export type CityCoverage = {
  city: { id: number; name: string };
  category: string;
  // Stores of the city that buy the category
  merchants: number;
};
