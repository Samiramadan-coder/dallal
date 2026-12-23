// Offers on listings (/v1/my/offers and /v1/offers/{id}/*). Labels and texts
// come back translated for the request's Accept-Language

import type { Money } from "./catalog";
import type { PageMeta } from "./listing";

export type ListingOfferSide = "buyer" | "seller";

export type ListingOffer = {
  id: number;
  you_are: ListingOfferSide;
  listing: {
    id: number;
    title: string;
    status: string;
    price: Money | null;
    cover_url: string | null;
    pricing_mode?: string;
    // Pieces left and held by deals (DH-164); sent for quantity > 1
    available_quantity?: number;
    reserved_quantity?: number;
  };
  // The total for every piece
  amount: Money;
  quantity: number;
  // One piece's price
  unit_amount?: Money | null;
  note: string | null;
  vs_price: { percent: number; text: string } | null;
  // "pending" | "held" | "accepted" | "withdrawn" | …: badges only know some
  status: string;
  status_label: string;
  turn: ListingOfferSide | null;
  your_turn: boolean;
  // How many counter offers each side has sent
  counters: Record<ListingOfferSide, number>;
  expires_at: string | null;
  chat_thread_id: number | null;
  deal_id: number | null;
  seller: { type: string; id: number; name: string | null; logo_url: string | null } | null;
  // Sent with the offers a store received
  buyer?: { id: number; name: string | null } | null;
  // Who sent the current amount
  last_by?: ListingOfferSide;
  hold_hours?: number | null;
  created_at: string;
};

export type ListingOfferList = {
  data: ListingOffer[];
  meta: PageMeta;
};
