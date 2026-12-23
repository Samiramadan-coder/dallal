// A deal on a listing (/v1/my/deals, kind "listing"): made when an offer is
// accepted. reserved → sold (the seller) → completed (the buyer confirms),
// or cancelled by the seller with a reason. Labels come back translated

import type { Money } from "./catalog";

// The seller's reason for cancelling a reservation
export const MAX_CANCEL_REASON = 500;

export type ListingDealStatus = "reserved" | "sold" | "completed" | "cancelled";

export type ListingDeal = {
  id: number;
  kind: "listing";
  you_are: "buyer" | "seller";
  // ListingDealStatus, or a newer one the steps don't know
  status: string;
  status_label: string;
  listing: { id: number; title: string; status: string; cover_url: string | null };
  listing_offer_id: number;
  // Pieces this deal holds
  quantity: number;
  chat_thread_id: number | null;
  // The total for every piece
  offer_amount: Money;
  unit_amount?: Money | null;
  final_amount: Money | null;
  store: { id: number; name: string; slug: string; logo_url: string | null } | null;
  buyer: { id: number; name: string | null } | null;
  reserved_until: string | null;
  sold_at: string | null;
  // The buyer confirms by then, or the deal closes on its own without a review
  confirm_by: string | null;
  cancel_reason: string | null;
  completed_at: string | null;
  cancelled_at: string | null;
  created_at: string;
};
