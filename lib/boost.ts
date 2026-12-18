// Boost links and rules shared by server and client code, so it must stay
// free of `server-only`

import type { ListingMode } from "@/types/listing";
import type { BoostCredits, BoostPayWith, BoostPrice, BoostType } from "@/types/boost";

// The card checkout of one boost. Unprefixed, like every Link href
export const boostCheckoutHref = (listing: number, type: BoostType, mode: ListingMode) =>
  `/checkout?${new URLSearchParams({ item: "boost", listing: String(listing), type, mode })}`;

// Where the gateway sends the user back after paying. Unprefixed
export const boostResultHref = (listing: number, type: BoostType, mode: ListingMode) =>
  `/checkout/result?${new URLSearchParams({ item: "boost", listing: String(listing), type, mode })}`;

// The listings page of each mode
export const listingsHref = (mode: ListingMode) =>
  mode === "store" ? "/dashboard/listings" : "/account/listings";

// How a boost can be paid. Only a store has plan credits; a free Featured
// buys a Featured only. Card is always possible
export function payOptions(
  boost: BoostPrice,
  credits: BoostCredits | null,
): { pay: BoostPayWith; enabled: boolean }[] {
  if (!credits) return [{ pay: "card", enabled: true }];
  return [
    { pay: "credits", enabled: credits.boost >= boost.credits },
    ...(boost.free_featured
      ? [{ pay: "free_featured" as const, enabled: credits.featured > 0 }]
      : []),
    { pay: "card", enabled: true },
  ];
}

// When a boost paid now ends: its days from now. null for a Bump (once)
export const boostEndsAt = (days: number | null): string | null =>
  days === null ? null : new Date(Date.now() + days * 86_400_000).toISOString();

const round = (n: number) => Math.round(n * 100) / 100;

// What a card pays: the price is with or without VAT (prices_include_vat),
// and VAT is vat_rate percent of the net price
export function boostBreakdown(amount: number, vatRate: number, includesVat: boolean) {
  const rate = vatRate / 100;
  const net = includesVat ? amount / (1 + rate) : amount;
  const total = includesVat ? amount : amount * (1 + rate);
  return { net: round(net), vat: round(total - net), total: round(total) };
}
